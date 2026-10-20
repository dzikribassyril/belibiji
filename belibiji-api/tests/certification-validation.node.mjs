// Pure validation tests: no database, server, credentials, or subprocess required.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readCertification, validateCertificateFile, certificationExpired, assertCertificationPublishable } from '../src/services/certificationService.js';

const body = { hasCertificate: 'true', certificateNumber: 'DEMO-001', certificateIssuer: 'Lembaga Uji', certificateIssuedAt: '2025-01-01' };
const pdf = { mimetype: 'application/pdf', originalname: 'sertifikat.pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF') };

test('pengajuan lama dan produk tanpa sertifikat tidak memerlukan dokumen', () => {
  assert.equal(readCertification({}, undefined), undefined);
  assert.equal(readCertification({ hasCertificate: 'false' }, undefined), null);
  assert.equal(readCertification({ hasCertificate: false }, undefined), null);
});

test('menolak pilihan kepemilikan yang salah atau sertifikat tanpa pilihan', () => {
  assert.throws(() => readCertification({ hasCertificate: 'yes' }, pdf));
  assert.throws(() => readCertification({ certificateNumber: '001' }, pdf));
  assert.throws(() => readCertification({ hasCertificate: false }, pdf));
});

test('nomor, penerbit, dan berkas wajib untuk sertifikat baru', () => {
  assert.throws(() => readCertification({ ...body, certificateNumber: ' ' }, pdf));
  assert.throws(() => readCertification({ ...body, certificateIssuer: '' }, pdf));
  assert.throws(() => readCertification(body, undefined));
  assert.throws(() => readCertification({ ...body, certificateNumber: 'X'.repeat(121) }, pdf));
});

test('tanggal harus valid, tidak di masa depan, dan berurutan', () => {
  for (const date of ['2025-02-30', 'not-a-date', '2099-01-01']) {
    assert.throws(() => readCertification({ ...body, certificateIssuedAt: date }, pdf));
  }
  assert.throws(() => readCertification({ ...body, certificateExpiresAt: '2024-12-31' }, pdf));
  assert.equal(readCertification({ ...body, certificateIssuedAt: '2024-02-29' }, pdf).issuedAt.toISOString().slice(0, 10), '2024-02-29');
});

test('nomor lot dan masa berlaku boleh kosong', () => {
  const result = readCertification(body, pdf);
  assert.equal(result.lotNumber, null);
  assert.equal(result.expiresAt, null);
  assert.equal(result.status, 'pending');
});

test('PDF, JPG, dan PNG harus memiliki signature yang sesuai', () => {
  assert.doesNotThrow(() => validateCertificateFile(pdf));
  assert.doesNotThrow(() => validateCertificateFile({ mimetype: 'image/jpeg', buffer: Buffer.from([255, 216, 255, 224]) }));
  assert.doesNotThrow(() => validateCertificateFile({ mimetype: 'image/png', buffer: Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]) }));
  assert.throws(() => validateCertificateFile({ ...pdf, buffer: Buffer.from('<script>') }));
  assert.throws(() => validateCertificateFile({ ...pdf, mimetype: 'text/plain' }));
});

test('berkas kosong dan lebih dari 5 MB ditolak', () => {
  assert.throws(() => validateCertificateFile({ ...pdf, buffer: Buffer.alloc(0) }));
  assert.throws(() => validateCertificateFile({ ...pdf, buffer: Buffer.alloc(5 * 1024 * 1024 + 1) }));
  const boundary = Buffer.alloc(5 * 1024 * 1024); boundary.write('%PDF-');
  assert.doesNotThrow(() => validateCertificateFile({ ...pdf, buffer: boundary }));
});

test('perbaikan metadata mempertahankan berkas dan mereset hasil pemeriksaan', () => {
  const result = readCertification(body, undefined, { number: 'OLD', status: 'reviewed' });
  assert.equal(result.documentData, undefined);
  assert.equal(result.status, 'pending');
  assert.equal(result.reviewNotes, null);
  assert.equal(result.reviewedAt, null);
  assert.equal(result.reviewedById, null);
});

test('nama berkas tidak menyimpan path atau karakter kontrol', () => {
  assert.equal(readCertification(body, { ...pdf, originalname: '../folder\\file\r\n.pdf' }).documentName, '.._folder_file__.pdf');
});

test('sertifikat kedaluwarsa tidak dapat dipublikasikan', () => {
  assert.equal(certificationExpired({ expiresAt: '2020-01-01' }), true);
  assert.equal(certificationExpired({ expiresAt: new Date().toISOString().slice(0, 10) }), false);
  assert.equal(certificationExpired({ expiresAt: null }), false);
  assert.throws(() => assertCertificationPublishable({ status: 'reviewed', expiresAt: '2020-01-01' }, 'ready'));
});

test('publikasi memerlukan pemeriksaan untuk produk yang mencantumkan sertifikat', () => {
  for (const status of ['pending', 'needs_revision']) {
    assert.throws(() => assertCertificationPublishable({ status }, 'ready'));
    assert.throws(() => assertCertificationPublishable({ status }, 'out_of_stock'));
    assert.doesNotThrow(() => assertCertificationPublishable({ status }, 'requested'));
  }
  assert.doesNotThrow(() => assertCertificationPublishable({ status: 'reviewed' }, 'ready'));
  assert.doesNotThrow(() => assertCertificationPublishable(null, 'ready'));
});
