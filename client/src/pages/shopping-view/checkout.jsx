import Address from "@/components/shopping-view/address";
import img from "../../assets/account.jpg";
import { useDispatch, useSelector } from "react-redux";
import UserCartItemsContent from "@/components/shopping-view/cart-items-content";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { createNewOrder } from "@/store/shop/order-slice";
import { useToast } from "@/components/ui/use-toast";
import { clearCartItems, clearCartFromServer } from "@/store/shop/cart-slice";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogFooter,
  DialogTitle,
} from "@/components/ui/dialog";

const paymentMethods = [
  {
    label: "Credit or Debit Card",
    value: "card",
    icons: ["/icons/visa.png", "/icons/mastercard.png", "/icons/rupay.png"],
  },
  {
    label: "Google Pay",
    value: "gpay",
    icon: "/icons/gpay.png",
  },
  {
    label: "PhonePe",
    value: "phonepe",
    icon: "/icons/phonepe.png",
  },
  {
    label: "Paytm",
    value: "paytm",
    icon: "/icons/paytm.png",
  },
  {
    label: "Cash on Delivery",
    value: "cod",
    icon: "/icons/cod.png",
  },
];

function ShoppingCheckout() {
  const { cartItems } = useSelector((state) => state.shopCart);
  const { user } = useSelector((state) => state.auth);
  const [currentSelectedAddress, setCurrentSelectedAddress] = useState(null);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState("");
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const dispatch = useDispatch();
  const { toast } = useToast();

  const totalCartAmount =
    cartItems && cartItems.items && cartItems.items.length > 0
      ? cartItems.items.reduce(
          (sum, currentItem) =>
            sum +
            (currentItem?.salePrice > 0
              ? currentItem?.salePrice
              : currentItem?.price) *
              currentItem?.quantity,
          0
        )
      : 0;

  function confirmCheckout() {
    setShowConfirmModal(true);
  }

  function handleConfirmOrder() {
    setShowConfirmModal(false);
    handlePlaceOrderDirectly();
  }

  function handlePlaceOrderDirectly() {
    if (!cartItems || cartItems.items.length === 0) {
      toast({
        title: "Your cart is empty. Please add items to proceed.",
        variant: "destructive",
      });
      return;
    }

    if (currentSelectedAddress === null) {
      toast({
        title: "Please select one address to proceed.",
        variant: "destructive",
      });
      return;
    }

    if (!selectedPaymentMethod) {
      toast({
        title: "Please select a payment method.",
        variant: "destructive",
      });
      return;
    }

    const orderData = {
      userId: user?.id,
      cartId: cartItems?._id,
      cartItems: cartItems.items.map((item) => ({
        productId: item?.productId,
        title: item?.title,
        image: item?.image,
        price: item?.salePrice > 0 ? item?.salePrice : item?.price,
        quantity: item?.quantity,
      })),
      addressInfo: {
        addressId: currentSelectedAddress?._id,
        address: currentSelectedAddress?.address,
        city: currentSelectedAddress?.city,
        pincode: currentSelectedAddress?.pincode,
        phone: currentSelectedAddress?.phone,
        notes: currentSelectedAddress?.notes,
      },
      orderStatus: "confirmed",
      paymentMethod: selectedPaymentMethod,
      paymentStatus: "paid",
      totalAmount: totalCartAmount,
      orderDate: new Date(),
      orderUpdateDate: new Date(),
    };

    dispatch(createNewOrder(orderData)).then((data) => {
      if (data?.payload?.success) {
        dispatch(clearCartItems());
        dispatch(clearCartFromServer(user?.id));
        toast({
          title: "Order placed successfully!",
          description: "You can view it in your orders section.",
          variant: "default",
        });
      } else {
        toast({
          title: "Something went wrong while placing the order.",
          variant: "destructive",
        });
      }
    });
  }

  return (
    <div className="flex flex-col">
      <div className="relative h-[300px] w-full overflow-hidden">
        <img src={img} className="h-full w-full object-cover object-center" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mt-5 p-5">
        <Address
          selectedId={currentSelectedAddress}
          setCurrentSelectedAddress={setCurrentSelectedAddress}
        />
        <div className="flex flex-col gap-4">
          {cartItems && cartItems.items && cartItems.items.length > 0
            ? cartItems.items.map((item) => (
                <UserCartItemsContent key={item._id} cartItem={item} />
              ))
            : null}
          <div className="mt-8 space-y-4">
            <div className="flex justify-between">
              <span className="font-bold">Total</span>
              <span className="font-bold">₹{totalCartAmount}</span>
            </div>
          </div>

          <div className="mt-4 border rounded-lg p-4">
            <h3 className="text-md font-semibold mb-3">Payment Method</h3>
            <div className="space-y-3">
              {paymentMethods.map((method) => (
                <div
                  key={method.value}
                  className={`flex items-center justify-between border px-4 py-2 rounded-lg cursor-pointer ${
                    selectedPaymentMethod === method.value
                      ? "border-blue-500 bg-blue-50"
                      : "border-gray-300"
                  }`}
                  onClick={() => setSelectedPaymentMethod(method.value)}
                >
                  <div className="flex items-center">
                    <input
                      type="radio"
                      name="payment"
                      checked={selectedPaymentMethod === method.value}
                      onChange={() => setSelectedPaymentMethod(method.value)}
                      className="mr-2"
                    />
                    <span className="text-sm">{method.label}</span>
                  </div>

                  {method.icons ? (
                    <div className="flex gap-1">
                      {method.icons.map((icon, i) => (
                        <img
                          key={i}
                          src={icon}
                          alt="card"
                          className="w-12 h-12"
                        />
                      ))}
                    </div>
                  ) : (
                    <img
                      src={method.icon}
                      alt={method.label}
                      className="w-12 h-12"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="mt-8 space-y-4">
            <div className="flex justify-between">
              <span className="font-bold">Total</span>
              <span className="font-bold">₹{totalCartAmount}</span>
            </div>
          </div>

          <div className="mt-4 w-full">
            <Button onClick={confirmCheckout} className="w-full">
              Checkout
            </Button>
          </div>

          <Dialog open={showConfirmModal} onOpenChange={setShowConfirmModal}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Confirm Checkout</DialogTitle>
              </DialogHeader>
              <div className="py-2 text-sm text-gray-600">
                Are you sure you want to place this order with a total of ₹
                {totalCartAmount}?
              </div>
              <DialogFooter className="flex justify-end gap-2 pt-4">
                <Button
                  variant="secondary"
                  onClick={() => setShowConfirmModal(false)}
                >
                  Cancel
                </Button>
                <Button onClick={handleConfirmOrder}>Confirm</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}

export default ShoppingCheckout;
