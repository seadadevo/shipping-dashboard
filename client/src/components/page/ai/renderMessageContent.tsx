import { ChartRenderer } from "./ChartRenderer";

// Helper function wrapper for external usage if needed
export const renderMessageContent = (text: string) => {
  const chartRegex = /```json-chart([\s\S]*?)```/;
  const match = text.match(chartRegex);

  if (match) {
    const jsonString = match[1];
    const parts = text.split(match[0]);
    return (
      <div className="flex flex-col gap-4 w-full">
        {parts[0].trim() && (
          <div className="leading-relaxed whitespace-pre-wrap">{parts[0]}</div>
        )}
        <ChartRenderer jsonString={jsonString} />
        {parts[1] && parts[1].trim() && (
          <div className="leading-relaxed whitespace-pre-wrap">{parts[1]}</div>
        )}
      </div>
    );
  }
  return <div className="leading-relaxed whitespace-pre-wrap">{text}</div>;
};
