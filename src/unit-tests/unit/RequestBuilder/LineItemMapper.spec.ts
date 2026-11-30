import test from 'ava';
import dotenv from 'dotenv';

import { FunctionConstant } from '../../../constants/functionConstant';
import { LineItem } from '../../../requestBuilder/LineItemMapper';
import { OrderInformationMapper } from '../../../requestBuilder/OrderInformationMapper';
import CaptureContextServiceConst from '../../const/CaptureContextServiceConst';
import PaymentAuthorizationServiceConstCC from '../../const/CreditCard/PaymentAuthorizationServiceConstCC';
import LineItemMapperConst from '../../const/LineItemMapperConst';

dotenv.config();

const lineItemMapper = new LineItem(
  PaymentAuthorizationServiceConstCC.shippingCart.lineItems[0],
  LineItemMapperConst.unitPrice,
  FunctionConstant.FUNC_GET_AUTHORIZATION_RESPONSE,
  CaptureContextServiceConst.locale,
  LineItemMapperConst.discountedCart.lineItems,
  PaymentAuthorizationServiceConstCC.payments as any,
  LineItemMapperConst.isShipping,
  LineItemMapperConst.discountedCart as any,
  LineItemMapperConst.isCustomLineItem,
  LineItemMapperConst.isTotalPriceDiscount,
  LineItemMapperConst.lineItemTotalAmount,
);

test.serial('Map line item values', async (t) => {
  try {
    const result = lineItemMapper.getLineItemDetails();
    if (Object.keys(result).length) {
      t.is(result.totalAmount, LineItemMapperConst.lineItemTotalAmount);
      t.is(result.unitPrice, LineItemMapperConst.unitPrice);
      t.is(result.discountAmount, 0);
    } else {
      t.fail(`Unexpected error: mapUpdateTokenBillTo' ${result}`);
    }
  } catch (error) {
    if (error instanceof Error) {
      t.fail(`Caught an error during execution: ${error.message}`);
    } else {
      t.fail(`Caught an unknown error: ${String(error)}`);
    }
  }
});

test.serial('Use shipping method name for shipping product name', (t) => {
  const cartObj = {
    shippingInfo: {
      shippingMethodName: 'Express Delivery',
      price: { centAmount: 200, fractionDigits: 2 },
    },
    totalPrice: { fractionDigits: 2 },
  } as any;
  const shippingLineItem = new LineItem(
    cartObj,
    2,
    FunctionConstant.FUNC_GENERATE_CAPTURE_CONTEXT,
    CaptureContextServiceConst.locale,
    null,
    null,
    true,
    cartObj,
    false,
    false,
    2,
  );

  const result = shippingLineItem.getLineItemDetails();

  t.is(result.productName, 'Express Delivery');
  t.is(result.productSku, 'shipping_and_handling');
  t.is(result.productCode, 'shipping_and_handling');
});

test.serial('Map each multiple-shipping entry using its own method name and tax rate', (t) => {
  const cartObj = {
    shippingMode: 'Multiple',
    lineItems: [],
    customLineItems: [],
    shipping: [
      {
        shippingInfo: {
          shippingMethodName: 'Standard Delivery',
          price: { centAmount: 1000, fractionDigits: 2 },
          taxRate: { amount: 0.1 },
        },
      },
      {
        shippingInfo: {
          shippingMethodName: 'Express Delivery',
          price: { centAmount: 2000, fractionDigits: 2 },
          taxRate: { amount: 0.2 },
        },
      },
    ],
    totalPrice: { centAmount: 3000, currencyCode: 'USD', fractionDigits: 2 },
  } as any;
  const orderInformation: any = new OrderInformationMapper(
    FunctionConstant.FUNC_GENERATE_CAPTURE_CONTEXT,
    null,
    null,
    cartObj,
    null,
    null,
    'Payments',
    'USD',
  ).getOrderInformation();

  t.is(orderInformation.lineItems.length, 2);
  t.is(orderInformation.lineItems[0].productName, 'Standard Delivery');
  t.is(orderInformation.lineItems[0].taxAmount, '0.91');
  t.is(orderInformation.lineItems[1].productName, 'Express Delivery');
  t.is(orderInformation.lineItems[1].taxAmount, '3.33');
  t.is(orderInformation.lineItems[0].productSku, 'shipping_and_handling');
  t.is(orderInformation.lineItems[1].productCode, 'shipping_and_handling');
});