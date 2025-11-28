import dataBahanAjar from "../json/dataBahanAjar.json";

const STORAGE_KEY_STOK = "sitta_stok";
const STORAGE_KEY_TRACKING = "sitta_tracking";

// Initialize localStorage dengan data dari JSON jika belum ada
export const initializeData = () => {
  if (!localStorage.getItem(STORAGE_KEY_STOK)) {
    localStorage.setItem(STORAGE_KEY_STOK, JSON.stringify(dataBahanAjar.stok || []));
  }
  if (!localStorage.getItem(STORAGE_KEY_TRACKING)) {
    // Convert tracking array ke object
    const trackingObj = {};
    if (dataBahanAjar.tracking && Array.isArray(dataBahanAjar.tracking)) {
      dataBahanAjar.tracking.forEach((entry) => {
        const key = Object.keys(entry)[0];
        trackingObj[key] = entry[key];
      });
    }
    localStorage.setItem(STORAGE_KEY_TRACKING, JSON.stringify(trackingObj));
  }
};

// Get stok dari localStorage
export const getStok = () => {
  initializeData();
  const stokData = localStorage.getItem(STORAGE_KEY_STOK);
  return stokData ? JSON.parse(stokData) : [];
};

// Update stok di localStorage
export const updateStok = (updatedStok) => {
  localStorage.setItem(STORAGE_KEY_STOK, JSON.stringify(updatedStok));
};

// Kurangi stok untuk item tertentu
export const reduceStok = (kode, quantity) => {
  const stok = getStok();
  const itemIndex = stok.findIndex((item) => item.kode === kode);
  
  if (itemIndex !== -1) {
    const currentQty = stok[itemIndex].qty;
    if (currentQty >= quantity) {
      stok[itemIndex].qty = currentQty - quantity;
      updateStok(stok);
      return { success: true, stok: stok };
    } else {
      return { success: false, message: "Stok tidak cukup" };
    }
  }
  return { success: false, message: "Item tidak ditemukan" };
};

// Get tracking dari localStorage
export const getTracking = () => {
  initializeData();
  const trackingData = localStorage.getItem(STORAGE_KEY_TRACKING);
  return trackingData ? JSON.parse(trackingData) : {};
};

// Generate nomor DO baru
export const generateNomorDO = () => {
  const year = new Date().getFullYear();
  const tracking = getTracking();
  const existingKeys = Object.keys(tracking);
  
  // Cari nomor urut terakhir
  let maxSeq = 0;
  existingKeys.forEach((key) => {
    const match = key.match(/DO(\d{4})-(\d+)/);
    if (match && parseInt(match[1]) === year) {
      const seq = parseInt(match[2]);
      if (seq > maxSeq) maxSeq = seq;
    }
  });
  
  const nextSeq = maxSeq + 1;
  const nomor = String(nextSeq).padStart(4, "0");
  return `DO${year}-${nomor}`;
};

// Tambah tracking baru
export const addTracking = (nomorDO, trackingData) => {
  const tracking = getTracking();
  tracking[nomorDO] = trackingData;
  localStorage.setItem(STORAGE_KEY_TRACKING, JSON.stringify(tracking));
  return tracking;
};

// Get semua data (untuk kompatibilitas)
export const getAllData = () => {
  return {
    upbjjList: dataBahanAjar.upbjjList || [],
    kategoriList: dataBahanAjar.kategoriList || [],
    pengirimanList: dataBahanAjar.pengirimanList || [],
    paket: dataBahanAjar.paket || [],
    stok: getStok(),
    tracking: getTracking(),
  };
};

