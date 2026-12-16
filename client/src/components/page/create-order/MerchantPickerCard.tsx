import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "../../ui/card";
import { Button } from "../../ui/button";
import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Textarea } from "../../ui/textarea";
import { Badge } from "../../ui/badge";

interface MerchantPickerCardProps {
  merchantSearchQuery: any;
  setMerchantSearchQuery: any;
  merchantResults: any;
  selectedMerchant: any;
  isSearchingMerchant: any;
  showMerchantList: any;
  handleSelectMerchant: any;
  handleClearMerchant: any;
}

export function MerchantPickerCard({
  merchantSearchQuery,
  setMerchantSearchQuery,
  merchantResults,
  selectedMerchant,
  isSearchingMerchant,
  showMerchantList,
  handleSelectMerchant,
  handleClearMerchant,
}: MerchantPickerCardProps) {
  return (
    <Card className={`border-2 shadow-sm transition-all ${selectedMerchant ? 'border-primary bg-primary/5' : 'border-secondary'}`}>
      <CardHeader className='pb-4 border-b mb-4 bg-secondary'>
          <CardTitle className="text-lg flex items-center ">
              <Store className="h-5 w-5 mx-2 text-blue-800" /> تحديد التاجر (المرسل)<span className="text-red-500 mr-1 text-sm">*</span>
          </CardTitle>
          <CardDescription>ابحث واختر التاجر الذي سيتم تسجيل الطلب باسمه.</CardDescription>
      </CardHeader>
      <CardContent>
          {selectedMerchant ? (
              <div className="flex items-center justify-between bg-white p-4 rounded-lg border border-green-200 shadow-sm">
                  <div className="flex items-center space-x-3 space-x-reverse">
                      <div className="bg-green-100 p-3 m-2 rounded-full">
                          <Store className="h-6 w-6 text-green-600" />
                      </div>
                      <div>
                          <h4 className="font-bold text-lg text-gray-800">{selectedMerchant.fullName}</h4>
                          <div className="flex text-sm text-muted-foreground space-x-3 space-x-reverse mt-1">
                              <span className="bg-gray-100 px-2 py-0.5 rounded">{selectedMerchant.phone}</span>
                              {selectedMerchant.storeName && (
                                  <span className="text-blue-600 font-medium">{selectedMerchant.storeName}</span>
                              )}
                          </div>
                      </div>
                  </div>
                  <Button variant="ghost" size="sm" onClick={handleClearMerchant} className="text-red-600 hover:text-red-700 hover:bg-red-50">
                      <Edit2 className="h-4 w-4 mr-2" />
                      تغيير
                  </Button>
              </div>
          ) : (
              <div className="relative">
                  <div className="relative">
                      <Search className="absolute right-3 top-3 h-5 w-5 text-gray-400" />
                      <Input 
                          placeholder="ابحث بالاسم، اسم المتجر، أو الهاتف (مثال: أحمد مجدي)"
                          className="pr-10 text-right h-12 text-lg border-gray-300 focus:border-blue-500"
                          value={merchantSearchQuery}
                          onChange={(e) => setMerchantSearchQuery(e.target.value)}
                      />
                  </div>

                  {showMerchantList && (
                      <div className="absolute w-full z-50 mt-2 bg-secondary border rounded-md shadow-xl max-h-60 overflow-auto">
                          {merchantResults.length > 0 ? (
                              merchantResults.map((merchant) => (
                                  <div 
                                      key={merchant._id}
                                      onClick={() => handleSelectMerchant(merchant)}
                                      className="p-3 hover:bg-blue-50 cursor-pointer border-b last:border-0 flex justify-between items-center group transition-colors"
                                  >
                                      <div className="flex flex-col">
                                          <span className="font-medium group-hover:text-blue-700">{merchant.fullName}</span>
                                          {merchant.storeName && <span className="text-xs text-muted-foreground">{merchant.storeName}</span>}
                                      </div>
                                      <span className="text-sm bg-gray-100 px-2 py-1 rounded text-gray-600">{merchant.phone}</span>
                                  </div>
                              ))
                          ) : (
                              !isSearchingMerchant && merchantSearchQuery.length > 1 && (
                                  <div className="p-4 text-center text-muted-foreground">لا يوجد تاجر بهذا الاسم</div>
                              )
                          )}
                          {isSearchingMerchant && (
                              <div className="p-4 text-center text-blue-600 flex items-center justify-center">
                                  <Loader2 className="h-4 w-4 animate-spin mr-2" /> جاري البحث...
                              </div>
                          )}
                      </div>
                  )}
              </div>
          )}
      </CardContent>
    </Card>
  );
}
