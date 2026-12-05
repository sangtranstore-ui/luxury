// Import Firebase SDK v10 (Modular CDN)
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getFirestore } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

// 1. Dán cấu hình Firebase của bạn vào đây
const firebaseConfig = {
  apiKey: "AIzaSyDp7fK4Dde-RqbJvIToyZbYKYBNRA4CfAM",
  authDomain: "quan-ly-ban-hang-cfec8.firebaseapp.com",
  projectId: "quan-ly-ban-hang-cfec8",
  storageBucket: "quan-ly-ban-hang-cfec8.firebasestorage.app",
  messagingSenderId: "1093174233963",
  appId: "1:1093174233963:web:8ecc1d600df8a7939c5a2e",
  measurementId: "G-QH8PD5Q1ZJ"
};

// 2. Cấu hình Cloudinary (Unsigned Upload)
export const CLOUDINARY_CONFIG = {
  cloudName: "zsmpmbcb",      // Ví dụ: dxyz12345
  uploadPreset: "tran-sang-store"  // Ví dụ: fashion_unsigned
};

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);
export const auth = getAuth(app);

// Hàm format tiền tệ VNĐ dùng chung toàn web
export function formatVND(amount) {
  return Number(amount || 0).toLocaleString('vi-VN') + '₫';
}