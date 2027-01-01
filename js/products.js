// 整合更動：原本前後端未串接時使用的靜態商品資料表（保留註解供交接對照）
/*
// 千層島 6 款商品統一資料表（首頁、詳情頁與購物車共用）
var PRODUCTS = [
  {
    id: "vanilla",
    name: "經典原味香草千層",
    category: "classic",
    categoryName: "經典系列",
    categoryEn: "CLASSIC SERIES",
    price: 199,
    slicePrice: 199,
    size6Price: 880,
    size8Price: 1180,
    sweetness: "♥♥♥♡♡（剛好的微甜，溫柔純粹）",
    short: "香草生乳與焦香餅皮交織，溫柔純粹。",
    description: "手工煎製蛋皮搭配香草生乳卡士達與鮮奶油，奶香細緻、甜而不膩。",
    front: "images/cakes/vanilla-front.png",
    layers: "images/cakes/vanilla-layers.png",
    layerNotes: ["焦香蛋皮", "香草生乳卡士達", "24 層薄餅皮", "中澤鮮奶油", "金黃底層"],
    rating: 4.8,
    stock: 12, // 新增：剩餘庫存數量
    reviews: []
  },
  {
    id: "chocolate",
    name: "經典巧克力千層",
    category: "classic",
    categoryName: "經典系列",
    categoryEn: "CLASSIC SERIES",
    price: 209,
    slicePrice: 209,
    size6Price: 900,
    size8Price: 1200,
    sweetness: "♥♡♡♡♡（濃郁微苦可可，不厚重）",
    short: "法芙娜可可微苦尾韻，濃郁不厚重。",
    description: "可可餅皮搭配黑巧生乳卡士達與鮮奶油，呈現大人系巧克力風味。",
    front: "images/cakes/chocolate-front.png",
    layers: "images/cakes/chocolate-layers.png",
    layerNotes: ["可可焦香蛋皮", "黑巧生乳卡士達", "24 層可可餅皮", "絲絨鮮奶油", "深焙底層"],
    rating: 4.7,
    stock: 12, // 新增：剩餘庫存數量
    reviews: []
  },
  {
    id: "matcha",
    name: "宇治抹茶千層",
    category: "tea",
    categoryName: "茶香系列",
    categoryEn: "TEA SERIES",
    price: 219,
    slicePrice: 219,
    size6Price: 920,
    size8Price: 1220,
    sweetness: "♥♥♡♡♡（抹茶微苦，尾韻回甘）",
    short: "抹茶微苦與乳香融合，尾韻回甘。",
    description: "宇治抹茶餅皮搭配抹茶生乳卡士達與鮮奶油，茶香濃郁、層次分明。",
    front: "images/cakes/matcha-front.png",
    layers: "images/cakes/matcha-layers.png",
    layerNotes: ["抹茶蛋皮", "抹茶生乳卡士達", "24 層抹茶餅皮", "抹茶鮮奶油", "茶香底層"],
    rating: 4.9,
    stock: 12, // 新增：剩餘庫存數量
    reviews: []
  },
  {
    id: "hojicha",
    name: "濃郁焙茶千層",
    category: "tea",
    categoryName: "茶香系列",
    categoryEn: "TEA SERIES",
    price: 219,
    slicePrice: 219,
    size6Price: 920,
    size8Price: 1220,
    sweetness: "♥♥♥♡♡（焙火茶香，溫暖不膩）",
    short: "重焙火香氣與醇厚奶餡，溫暖茶韻。",
    description: "炭焙茶香餅皮搭配焙茶生乳卡士達與鮮奶油，醇厚耐吃不甜膩。",
    front: "images/cakes/hojicha-front.png",
    layers: "images/cakes/hojicha-layers.png",
    layerNotes: ["焙茶蛋皮", "焙茶生乳卡士達", "24 層焙茶餅皮", "焙茶鮮奶油", "焙香底層"],
    rating: 4.8,
    stock: 12, // 新增：剩餘庫存數量
    reviews: []
  },
  {
    id: "fruit",
    name: "繽紛綜合水果千層",
    category: "fruit",
    categoryName: "水果系列",
    categoryEn: "FRUIT SERIES",
    price: 239,
    slicePrice: 239,
    size6Price: 950,
    size8Price: 1250,
    sweetness: "♥♥♥♥♡（多汁果丁，清爽繽紛）",
    short: "草莓、奇異果與鮮果丁，清爽繽紛。",
    description: "香草奶霜襯托新鮮水果夾層，口感清甜、視覺亮眼。",
    front: "images/cakes/fruit-front.png",
    layers: "images/cakes/fruit-layers.png",
    layerNotes: ["焦香蛋皮", "香草生乳卡士達", "24 層薄餅皮", "綜合果丁奶霜", "金黃底層"],
    rating: 4.8,
    stock: 0, // 新增：剩餘庫存數量
    reviews: []
  },
  {
    id: "strawberry",
    name: "戀戀草莓千層",
    category: "fruit",
    categoryName: "水果系列",
    categoryEn: "FRUIT SERIES",
    price: 259,
    slicePrice: 259,
    size6Price: 980,
    size8Price: 1280,
    sweetness: "♥♥♥♡♡（酸甜清新，莓果香氣）",
    short: "新鮮草莓與草莓生乳，酸甜清新。",
    description: "新鮮草莓搭配草莓生乳卡士達與奶香餅皮，果香明亮不膩口。",
    front: "images/cakes/strawberry-front.png",
    layers: "images/cakes/strawberry-layers.png",
    layerNotes: ["奶香蛋皮", "草莓生乳卡士達", "24 層薄餅皮", "草莓鮮奶油", "金黃底層"],
    rating: 4.9,
    stock: 12, // 新增：剩餘庫存數量
    reviews: []
  }
];
*/

// 整合更動：改由後端 APIproducts.jsp 非同步載入商品資料
var PRODUCTS = [];

// 原本寫死的 API 路徑（保留供對照）：
// var PRODUCTS_READY = fetch("/final_page/APIproducts.jsp")
var scriptBase = (document.currentScript && document.currentScript.src)
  ? document.currentScript.src
  : window.location.href;
var PRODUCT_API_URL = new URL("../../APIproducts.jsp", scriptBase).href;

var PRODUCTS_READY = fetch(PRODUCT_API_URL)
  .then(function (response) {
    if (!response.ok) {
      throw new Error("載入商品失敗，HTTP 狀態碼：" + response.status);
    }
    return response.json();
  })
  .then(function (data) {
    if (Array.isArray(data)) {
      PRODUCTS = data;
    } else if (data && Array.isArray(data.products)) {
      PRODUCTS = data.products;
    } else if (data && Array.isArray(data.data)) {
      PRODUCTS = data.data;
    } else {
      PRODUCTS = [];
    }

    window.dispatchEvent(
      new CustomEvent("productsLoaded", {
        detail: PRODUCTS
      })
    );
    return PRODUCTS;
  })
  .catch(function (error) {
    console.error("讀取 APIproducts.jsp 發生錯誤：", error);
    window.dispatchEvent(
      new CustomEvent("productsLoadError", {
        detail: error
      })
    );
    throw error;
  });