import type { Product } from "./types";
import { Button } from "../../../ui/button";
import { Card } from "../../../ui/card";
import { CardContent } from "../../../ui/card";
import { CardHeader } from "../../../ui/card";
import { CardTitle } from "../../../ui/card";
import { Dialog } from "../../../ui/dialog";
import { DialogContent } from "../../../ui/dialog";
import { DialogFooter } from "../../../ui/dialog";
import { DialogHeader } from "../../../ui/dialog";
import { DialogTitle } from "../../../ui/dialog";
import { DialogTrigger } from "../../../ui/dialog";
import { Input } from "../../../ui/input";
import { Label } from "../../../ui/label";
import { Package } from "lucide-react";
import { Plus } from "lucide-react";
import { Table } from "../../../ui/table";
import { TableBody } from "../../../ui/table";
import { TableCell } from "../../../ui/table";
import { TableHead } from "../../../ui/table";
import { TableHeader } from "../../../ui/table";
import { TableRow } from "../../../ui/table";
import { Trash2 } from "lucide-react";

interface PackageContentsCardProps {
  products: Product[];
  isAddingProduct: any;
  setIsAddingProduct: any;
  newProduct: any;
  setNewProduct: any;
  handleAddProduct: any;
  handleDeleteProduct: any;
}

export function PackageContentsCard({
  products,
  isAddingProduct,
  setIsAddingProduct,
  newProduct,
  setNewProduct,
  handleAddProduct,
  handleDeleteProduct
}: PackageContentsCardProps) {
  return (
<Card className="shadow-sm">
  <CardHeader className="bg-secondary border-b pb-4 mb-4">
      <div className="flex items-center justify-between">
          <CardTitle className='flex items-center text-lg'><Package className='h-5 w-5 mx-2 text-primary'/> محتويات الشحنة</CardTitle>
          <Dialog open={isAddingProduct} onOpenChange={setIsAddingProduct}>
              <DialogTrigger asChild>
                  <Button className='bg-blue-600 hover:bg-blue-700'> 
                      <Plus className='mr-2 h-4 w-4'/> إضافة منتج
                  </Button>
              </DialogTrigger>
              <DialogContent className='bg-background' dir='rtl'>
                  <DialogHeader><DialogTitle className='text-blue-600'>إضافة منتج جديد</DialogTitle></DialogHeader>
                  <div className='space-y-4 py-4'>
                      <div className='space-y-2'>
                          <Label>اسم المنتج <span className="text-red-500">*</span></Label>
                          <Input 
                              value={newProduct.name} 
                              onChange={(e)=>setNewProduct({...newProduct, name:e.target.value})} 
                              className='text-right'
                              placeholder="مثال: قميص ، حذاء ..."
                          />
                      </div>
                      <div className='grid gap-4 grid-cols-2'>
                          <div className='space-y-2'>
                              <Label>الكمية <span className="text-red-500">*</span></Label>
                              <Input 
                                  type="number" 
                                  value={newProduct.quantity} 
                                  onChange={(e)=>setNewProduct({...newProduct, quantity: +e.target.value})} 
                                  className='text-right'
                                  min={1}
                              />
                          </div>
                          <div className='space-y-2'>
                              <Label>وزن القطعة (كجم) <span className="text-red-500">*</span></Label>
                              <Input 
                                  type="number" 
                                  step="0.1" 
                                  value={newProduct.weight} 
                                  onChange={(e)=>setNewProduct({...newProduct, weight: +e.target.value})} 
                                  className='text-right'
                                  min={0.1}
                              />
                          </div>
                      </div>
                  </div>
                  <DialogFooter>
                      <Button onClick={handleAddProduct} className="w-full sm:w-auto">إضافة للقائمة</Button>
                  </DialogFooter>
              </DialogContent>
          </Dialog>
      </div>
      {/* معلومات الوزن الاساسي والاضافي */}
      {/* <p className="text-xs text-muted-foreground mb-2">الوزن الأساسي هو ... كجم - وتكلفة كل كجم إضافي هي ... جنيه</p> */}
  </CardHeader>
  <CardContent>
      {products.length > 0 ? (
          <div className="rounded-md border overflow-hidden">
              <Table>
                  <TableHeader className="bg-background">
                      <TableRow>
                          <TableHead className='text-right'>الاسم</TableHead>
                          <TableHead className='text-center'>الكمية</TableHead>
                          <TableHead className='text-center'>وزن الوحدة</TableHead>
                          <TableHead className='text-center'>الإجراءات</TableHead>
                      </TableRow>
                  </TableHeader>
                  <TableBody>
                      {products.map(p => (
                          <TableRow key={p.id}>
                              <TableCell className="font-medium">{p.name}</TableCell>
                              <TableCell className='text-center'>{p.quantity}</TableCell>
                              <TableCell className='text-center'>{p.weight} كجم</TableCell>
                              <TableCell className='text-center'>
                                  <Button variant="ghost" size="icon" className="text-red-500 hover:text-red-700 hover:bg-red-50" onClick={()=>handleDeleteProduct(p.id)}>
                                      <Trash2 className='h-4 w-4'/>
                                  </Button>
                              </TableCell>
                          </TableRow>
                      ))}
                  </TableBody>
              </Table>
          </div>
      ) : (
          <div className='flex flex-col items-center justify-center py-12 border-2 border-dashed rounded-lg text-muted-foreground bg-secondary'>
              <div className="bg-foreground p-4 rounded-full mb-3 shadow-sm">
                  <Package className="h-10 w-10 text-gray-300" />
              </div>
              <p className="font-medium">لا يوجد منتجات مضافة بعد</p>
              <p className="text-sm mt-1 text-gray-500">اضغط على زر "إضافة منتج" بالأعلى للبدء</p>
          </div>
      )}
  </CardContent>
</Card>
  );
}
