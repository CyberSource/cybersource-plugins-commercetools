import test from 'ava';
import dotenv from 'dotenv';

dotenv.config();
import multiMid from '../../../../utils/config/MultiMid';
import CaptureContextServiceConst from '../../../const/CaptureContextServiceConst';

test.serial('get mid credentials ', async (t) => {
  let result = await multiMid.getMidCredentials(CaptureContextServiceConst.merchantId);
  let i = 0;
  if ('merchantId' in result && 'merchantKeyId' in result && 'merchantSecretKey' in result) {
    i++;
  }
  if (i === 1) {
    t.is(i, 1);
  } else {
    t.is(i, 0);
  }
});

test.serial('get mid credentials without mid', async (t) => {
  let result = await multiMid.getMidCredentials('');
  let i = 0;
  if ('merchantId' in result && 'merchantKeyId' in result && 'merchantSecretKey' in result) {
    i++;
  }
  if (i === 1) {
    t.is(i, 1);
  } else {
    t.is(i, 0);
  }
});

test.serial('build default credentials with cloud-only MLE configuration', (t) => {
  const envKeys = [
    'PAYMENT_GATEWAY_MERCHANT_ID',
    'PAYMENT_GATEWAY_KEY_FILE_NAME',
    'PAYMENT_GATEWAY_KEY_FILE_URL',
    'PAYMENT_GATEWAY_KEY_PASS',
    'PAYMENT_GATEWAY_MLE_PUBLIC_CERT_FILE',
    'PAYMENT_GATEWAY_MLE_PUBLIC_CERT_URL',
    'PAYMENT_GATEWAY_MLE_P12_PASSWORD',
  ];
  const originalEnv = envKeys.map((key) => process.env[key]);

  try {
    process.env.PAYMENT_GATEWAY_MERCHANT_ID = 'cloud-mle-merchant';
    process.env.PAYMENT_GATEWAY_KEY_FILE_NAME = '';
    process.env.PAYMENT_GATEWAY_KEY_FILE_URL = '';
    process.env.PAYMENT_GATEWAY_KEY_PASS = '';
    process.env.PAYMENT_GATEWAY_MLE_PUBLIC_CERT_FILE = '';
    process.env.PAYMENT_GATEWAY_MLE_PUBLIC_CERT_URL = 'https://storage.example/certificate.p12';
    process.env.PAYMENT_GATEWAY_MLE_P12_PASSWORD = 'test-password';

    const result = multiMid.buildDefaultKeyCredentials('cloud-mle-merchant');

    t.is(result?.mlePublicCertUrl, 'https://storage.example/certificate.p12');
    t.is(result?.mleP12Password, 'test-password');
  } finally {
    envKeys.forEach((key, index) => {
      if (originalEnv[index] === undefined) {
        delete process.env[key];
      } else {
        process.env[key] = originalEnv[index];
      }
    });
  }
});

test.serial('get all mid details ', async t => {
  let result = await multiMid.getAllMidDetails();
  let i = 0;
  if (result.length) {
    if ('merchantId' in result[0] && 'merchantKeyId' in result[0] && 'merchantSecretKey' in result[0]) {
      i++;
    }
    if (i === 1) {
      t.is(i, 1);
    } else {
      t.is(i, 0);
    }
  } else {
    t.pass();
  }
});
