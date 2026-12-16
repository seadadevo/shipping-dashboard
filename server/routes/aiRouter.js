const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const pdf = require("pdf-parse");
const csv = require("csv-parser");
const tesseract = require("tesseract.js");

const {
  client,
  COLLECTION_NAME,
  getEmbedding,
  parseCSV,
  processAndStoreDocument,
} = require("./ai/rag");
const { fetchDynamicSystemContext } = require("./ai/systemContext");
const { generateAnswer } = require("./ai/answer");

const router = express.Router();
const upload = multer({ dest: "uploads/" });
const { protect } = require("../middleware/authMiddleware");

// The assistant reads live business data, so every request must carry a valid
// session: the role and user id come from the token, never from the body.
router.use(protect);
router.post("/chat", upload.single("file"), async (req, res) => {
  try {
    const question = req.body.question;
    const file = req.file;
    const userId = req.user._id;
    const userType = req.user.userType;

    // Check if we have at least one of them
    if (!question && !file) {
      return res
        .status(400)
        .json({ error: "Please provide a question or a file." });
    }

    console.log(
      `💬 Request: QuestionType=${typeof question}, QuestionValue="${question}", File=${
        file ? file.originalname : "None"
      }`
    );

    let fileContext = "";
    let base64Image = null;

    if (file) {
      console.log(`📂 Processing attached file: ${file.originalname}`);
      const filePath = file.path;
      let rawText = "";

      const isPdf =
        file.mimetype === "application/pdf" ||
        file.originalname.toLowerCase().endsWith(".pdf");
      const isCsv =
        file.mimetype === "text/csv" ||
        file.mimetype === "application/vnd.ms-excel" ||
        file.originalname.toLowerCase().endsWith(".csv");
      const isImage =
        file.mimetype.startsWith("image/") ||
        /\.(jpg|jpeg|png|webp)$/.test(file.originalname.toLowerCase());

      try {
        if (isImage) {
          // Read image as Base64 for Vision API
          const imageBuffer = fs.readFileSync(filePath);
          // Construct full Data URI with correct Mime Type
          base64Image = `data:${file.mimetype};base64,${imageBuffer.toString(
            "base64"
          )}`;
        }

        if (isPdf) {
          console.log("📄 Detected PDF. Reading file...");
          const dataBuffer = fs.readFileSync(filePath);
          console.log(`📄 PDF Buffer Size: ${dataBuffer.length} bytes`);
          try {
            const data = await pdf(dataBuffer);
            rawText = data.text;
            console.log(
              `📄 PDF Extraction Success. Text Length: ${rawText.length}`
            );
          } catch (pdfErr) {
            console.error("❌ PDF Parse Error:", pdfErr);
            rawText = ""; // Treat as empty if parsing crashes
          }
        } else if (isCsv) {
          rawText = await parseCSV(filePath);
        } else if (isImage) {
       
          const {
            data: { text },
          } = await tesseract.recognize(filePath, "ara+eng");
          rawText = text;
        } else {
          rawText = fs.readFileSync(filePath, "utf-8");
        }

        console.log(
          `🔍 Extracted Text Length: ${rawText ? rawText.length : 0} chars`
        );
        if (rawText && rawText.length < 200)
          console.log(`🔍 Preview: ${rawText}`);

        // Index file into Vector DB, preserving Base Document context.
        // Index file into Vector DB, preserving Base Document context.
        // ENFORCE MINIMUM CONTENT: Stricter for PDF to catch scanned files. Relaxed for TXT/CSV.
        const minLength = isPdf ? 5 : 1; // WAS 50. Lowered to 5 to allow simple test PDFs.
        if (rawText && rawText.trim().length > minLength) {
          try {
            await processAndStoreDocument(rawText, {
              owner: String(userId),
              userType,
            });
          } catch (ragErr) {
            console.warn(
              "⚠️ RAG Indexing failed (continuing with raw text):",
              ragErr.message
            );
          }
          fileContext = rawText; // Keep a reference
        } else {
          console.log(
            `⚠️ File text too short (<${minLength} chars), treating as empty/scanned.`
          );
          fileContext = ""; // Force empty to trigger the smart error handler
        }
      } catch (fileErr) {
        console.error("Error parsing file:", fileErr);
      
        return res
          .status(400)
          .json({ error: `Failed to process file: ${fileErr.message}` });
      } finally {
        
        if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
      }
    }

  

    let finalAnswer = "";

    if (file && !question) {
      console.log(
        `🔍 CASE A TRIGGERED: File Only. ContextLen=${
          fileContext.length
        }, hasBase64=${!!base64Image}`
      );
      if (fileContext || base64Image) {
        // Ask AI to summarize the new content
        const summaryPrompt =
          "I have uploaded a file (content is embedded above/below). Please analyze it and give me a comprehensive summary in Arabic.";

        // Explicitly format the context for CASE A so AI knows this IS the file
        const formattedContext = fileContext
          ? `\n=============== [EMBEDDED FILE CONTENT START] ===============\n${fileContext}\n=============== [EMBEDDED FILE CONTENT END] ===============\n`
          : "";

        // Stream the summary
        res.setHeader("Content-Type", "text/plain; charset=utf-8"); // Optional: Consider Transfer-Encoding chunked
        await generateAnswer(formattedContext, summaryPrompt, res, base64Image);
      } else {
        // Smart Error Handling
        if (isPdf) {
          return res.json({
            answer: `⚠️ **عذراً، لم أتمكن من استخراج نص من هذا الملف (PDF).**\n\n- يبدو أن الملف "ممسوح ضوئياً" (Scanned) أو عبارة عن صور.\n- ✨ **الحل:** يرجى التقاط **لقطة شاشة (Screenshot)** للصفحة ورفعها كصورة. سأستخدم "عيوني" الذكية (Vision) لقراءتها فوراً!`,
          });
        }
        return res.json({
          answer: `✅ تم رفع الملف **${file.originalname}** بنجاح، ولكن لم أتمكن من قراءة النص بوضوح. حاول رفعه كصورة أو ملف نصي.`,
        });
      }
      return; 
    }

    if (question) {
     
      const queryVector = await getEmbedding(question);
      const collection = await client.getCollection({ name: COLLECTION_NAME });

      const result = await collection.query({
        queryEmbeddings: [queryVector],
        nResults: 3,
        // Only this user's own uploads plus the shared knowledge base may
        // come back; another user's file must never surface here.
        where: { owner: { $in: [String(userId), "shared"] } },
      });

      let retrievedContext =
        result.metadatas && result.metadatas[0]
          ? result.metadatas[0].map((m) => (m ? m.text : "")).join("\n---\n")
          : "";

    

      // --- INJECT DYNAMIC SYSTEM DATA ---
      const systemContext = await fetchDynamicSystemContext(
        userType,
        userId,
        question
      );

      retrievedContext = `
      ${systemContext}

      ${
        fileContext
          ? `\n=============== [EMBEDDED FILE CONTENT START] ===============\n${fileContext}\n=============== [EMBEDDED FILE CONTENT END] ===============\n(Please analyze the content above)`
          : ""
      }

      [EXISTING KNOWLEDGE BASE]:
      ${retrievedContext}
      `;

      finalAnswer = await generateAnswer(
        retrievedContext,
        question,
        res,
        base64Image
      );
      return; // Response ended by generateAnswer stream
    }
  } catch (error) {
    console.error("❌ Error in /chat:", error);
    res.status(500).json({ error: "Failed to process request." });
  }
});


module.exports = router;
