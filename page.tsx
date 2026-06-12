"use client";

import React, { useState, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Droplet,
  ShoppingCart,
  ShieldCheck,
  LayoutDashboard,
  Plus,
  Minus,
  Trash2,
  Percent,
  RefreshCw,
  FileSpreadsheet,
  Sparkles,
  PlusCircle,
  CreditCard,
  Lock,
  CheckCircle,
  AlertTriangle,
  User,
  DollarSign,
  Package,
  Shield,
  Key,
  Edit,
  Database,
  ArrowRight,
  Sparkle,
  Users,
  Coins,
  MapPin,
  Clock
} from "lucide-react";

// Types
interface Product {
  id: string;
  name: string;
  subName: string;
  price: number;
  image: string;
  description: string;
  size: string;
}

interface CartItem {
  id: string;
  product: Product;
  quantity: number;
  customLabelEnabled: boolean;
  labelText: string;
  labelBgColor: string;
  labelTextColor: string;
  labelLogoEnabled: boolean;
}

interface Order {
  id: string;
  customerName: string;
  itemsSummary: string;
  cratesOrdered: number;
  customLabelStatus: "Yes" | "No";
  discountApplied: "Yes" | "No";
  totalAmount: number;
  status: "Paid" | "Processing" | "Delivered";
  time: string;
}

interface Employee {
  id: string;
  name: string;
  role: string;
  status: "Present" | "On Route" | "Absent" | "Leave";
  baseSalary: number;
  monthlyPayout: number;
}

interface Offer {
  code: string;
  discount: number;
  description: string;
}

// Initial Data (Crates Only)
const INITIAL_PRODUCTS: Product[] = [
  {
    id: "can-250ml",
    name: "EcoPeti 24x 250ml Crate",
    subName: "Compact Event Hydration Peti",
    price: 8.00,
    image: "/water_can_light.png",
    description: "A compact box of 24 premium 250ml mini-bottles. Designed for rapid deployment at conferences, sports gatherings, and office routes.",
    size: "24 Bottles x 250ml"
  },
  {
    id: "peti-1l",
    name: "AquaPeti 12x 1L Crate",
    subName: "Standard Pure Mineral Crate",
    price: 14.00,
    image: "/bottle_crate_light.png",
    description: "12 heavy-duty 1L mineral water bottles packed in our signature light carbon-reinforced composite crate (peti). Ideal for daily operational usage.",
    size: "12 Bottles x 1 Liter"
  }
];

const INITIAL_ORDERS: Order[] = [
  {
    id: "TX-4098",
    customerName: "Alex Mercer",
    itemsSummary: "3x EcoPeti 250ml",
    cratesOrdered: 3,
    customLabelStatus: "No",
    discountApplied: "Yes",
    totalAmount: 18.00, // 3 * 8 * 0.75
    status: "Paid",
    time: "10m ago"
  },
  {
    id: "TX-4097",
    customerName: "Neo Corp HQ",
    itemsSummary: "10x AquaPeti 1L Crate",
    cratesOrdered: 10,
    customLabelStatus: "Yes",
    discountApplied: "Yes",
    totalAmount: 116.25, // 10 * (14 + 1.5) * 0.75
    status: "Paid",
    time: "32m ago"
  },
  {
    id: "TX-4096",
    customerName: "Sarah Connor",
    itemsSummary: "1x EcoPeti 250ml, 2x AquaPeti Crate",
    cratesOrdered: 3,
    customLabelStatus: "No",
    discountApplied: "No",
    totalAmount: 36.00, // 8 + 2 * 14 = 36
    status: "Delivered",
    time: "1h ago"
  }
];

const INITIAL_EMPLOYEES: Employee[] = [
  {
    id: "EMP-001",
    name: "Ramesh Kumar",
    role: "Delivery Driver",
    status: "On Route",
    baseSalary: 450.00,
    monthlyPayout: 450.00
  },
  {
    id: "EMP-002",
    name: "Sita Sharma",
    role: "Warehouse Operations",
    status: "Present",
    baseSalary: 500.00,
    monthlyPayout: 500.00
  },
  {
    id: "EMP-003",
    name: "Vikram Singh",
    role: "Logistics Coordinator",
    status: "Present",
    baseSalary: 600.00,
    monthlyPayout: 600.00
  },
  {
    id: "EMP-004",
    name: "Pooja Patel",
    role: "AI Systems Supervisor",
    status: "Leave",
    baseSalary: 750.00,
    monthlyPayout: 750.00
  }
];

const INITIAL_OFFERS: Offer[] = [
  {
    code: "SUMMER20",
    discount: 20,
    description: "20% off on all items for summer hydration rush"
  },
  {
    code: "AQUA10",
    discount: 10,
    description: "10% off for new enterprise clients"
  }
];

const LABEL_COLORS = [
  { name: "Cyan", hex: "#06b6d4", bgClass: "bg-cyan-500", textClass: "text-cyan-500" },
  { name: "Emerald", hex: "#10b981", bgClass: "bg-emerald-500", textClass: "text-emerald-500" },
  { name: "Indigo", hex: "#6366f1", bgClass: "bg-indigo-500", textClass: "text-indigo-500" },
  { name: "Orange", hex: "#f97316", bgClass: "bg-orange-500", textClass: "text-orange-500" },
  { name: "Pink", hex: "#ec4899", bgClass: "bg-pink-500", textClass: "text-pink-500" }
];

export default function Home() {
  // Simulated Authentication Roles: "customer" | "admin"
  const [userRole, setUserRole] = useState<"customer" | "admin">("customer");

  // Admin ERP Active Sheet: "orders" | "employees" | "financials"
  const [adminActiveTab, setAdminActiveTab] = useState<"orders" | "employees" | "financials">("orders");

  // App Core States
  const [products, setProducts] = useState<Product[]>(INITIAL_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>(INITIAL_ORDERS);
  const [employees, setEmployees] = useState<Employee[]>(INITIAL_EMPLOYEES);
  const [offers, setOffers] = useState<Offer[]>(INITIAL_OFFERS);
  
  const [promoCode, setPromoCode] = useState("");
  const [appliedOffer, setAppliedOffer] = useState<Offer | null>(null);
  const [promoError, setPromoError] = useState("");
  const [promoSuccess, setPromoSuccess] = useState("");

  // Customer Checkout Details
  const [customerName, setCustomerName] = useState("");
  const [checkoutStep, setCheckoutStep] = useState<"idle" | "scanning" | "success">("idle");
  const [latestOrderId, setLatestOrderId] = useState("");

  // Admin Configuration Panels
  const [showAddOfferModal, setShowAddOfferModal] = useState(false);
  const [newOfferCode, setNewOfferCode] = useState("");
  const [newOfferDiscount, setNewOfferDiscount] = useState(15);
  const [newOfferDesc, setNewOfferDesc] = useState("");
  
  // Admin Price Editing States
  const [editingProductId, setEditingProductId] = useState("can-250ml");
  const [newProductPrice, setNewProductPrice] = useState("8.00");

  // Customer Catalog Selection Quantities
  const [catalogQuantities, setCatalogQuantities] = useState<Record<string, number>>({
    "can-250ml": 1,
    "peti-1l": 1
  });

  // Custom Label Studio States
  const [selectedCustomizeProductId, setSelectedCustomizeProductId] = useState("can-250ml");
  const [customLabelActive, setCustomLabelActive] = useState(false);
  const [customLabelText, setCustomLabelText] = useState("AQUAFLUX");
  const [customLabelBg, setCustomLabelBg] = useState(LABEL_COLORS[0]);
  const [customLabelTextColor, setCustomLabelTextColor] = useState("#ffffff");
  const [customLabelLogo, setCustomLabelLogo] = useState(true);

  // AI Insight State
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [aiInsight, setAiInsight] = useState(
    "AI Alert: Crate custom labeling has boosted gross ticket averages by 14.5% this month."
  );

  // Toast notification state
  const [toastMessage, setToastMessage] = useState("");
  
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(""), 3000);
  };

  // Adjust catalog quantities
  const handleAdjustCatalogQty = (prodId: string, delta: number) => {
    setCatalogQuantities((prev) => {
      const current = prev[prodId] || 1;
      const next = Math.max(1, current + delta);
      return { ...prev, [prodId]: next };
    });
  };

  // Add standard product to cart
  const handleAddStandardToCart = (product: Product) => {
    const qty = catalogQuantities[product.id] || 1;
    const cartItemId = `${product.id}-standard`;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.id === cartItemId
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [
        ...prev,
        {
          id: cartItemId,
          product,
          quantity: qty,
          customLabelEnabled: false,
          labelText: "",
          labelBgColor: "",
          labelTextColor: "",
          labelLogoEnabled: false
        }
      ];
    });

    showToast(`Added ${qty} Crate(s) of ${product.name} to cart.`);
    setCatalogQuantities((prev) => ({ ...prev, [product.id]: 1 }));
  };

  // Add customized product to cart from Label Studio
  const handleAddCustomToCart = () => {
    const targetProduct = products.find((p) => p.id === selectedCustomizeProductId);
    if (!targetProduct) return;

    const qty = catalogQuantities[selectedCustomizeProductId] || 1;
    
    const customizationHash = customLabelActive 
      ? `${customLabelText}-${customLabelBg.name}-${customLabelTextColor}-${customLabelLogo}`
      : "standard";
    const cartItemId = `${targetProduct.id}-${customizationHash}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.id === cartItemId);
      if (existing) {
        return prev.map((item) =>
          item.id === cartItemId
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [
        ...prev,
        {
          id: cartItemId,
          product: targetProduct,
          quantity: qty,
          customLabelEnabled: customLabelActive,
          labelText: customLabelActive ? customLabelText : "",
          labelBgColor: customLabelActive ? customLabelBg.hex : "",
          labelTextColor: customLabelActive ? customLabelTextColor : "",
          labelLogoEnabled: customLabelActive ? customLabelLogo : false
        }
      ];
    });

    if (customLabelActive) {
      showToast(`Added customized ${targetProduct.name} to cart.`);
    } else {
      showToast(`Added ${qty} Crate(s) of ${targetProduct.name} to cart.`);
    }

    setCatalogQuantities((prev) => ({ ...prev, [selectedCustomizeProductId]: 1 }));
  };

  const updateQuantity = (itemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (item.id === itemId) {
            const nextQty = item.quantity + delta;
            return { ...item, quantity: nextQty };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const removeFromCart = (itemId: string) => {
    setCart((prev) => prev.filter((item) => item.id !== itemId));
    showToast("Item removed from cart.");
  };

  // Synchronize cart product prices when admin edits prices
  const syncedCart = useMemo(() => {
    return cart.map((item) => {
      const currentProduct = products.find((p) => p.id === item.product.id);
      if (currentProduct && currentProduct.price !== item.product.price) {
        return {
          ...item,
          product: currentProduct
        };
      }
      return item;
    });
  }, [cart, products]);

  // Bulk Discount calculation helpers
  const cartCalculations = useMemo(() => {
    let subtotalPrice = 0;
    let labelChargesTotal = 0;
    let bulkDiscountsTotal = 0;
    let totalCrates = 0;
    let hasDiscountApplied = false;
    let customLabelActive = false;

    const itemsList = syncedCart.map((item) => {
      const baseProductPrice = item.product.price;
      const labelChargePerCrate = item.customLabelEnabled ? 1.50 : 0;
      
      const originalCratePrice = baseProductPrice + labelChargePerCrate;
      const isDiscountEligible = item.quantity >= 3;
      const discountRate = isDiscountEligible ? 0.25 : 0;
      
      const unitDiscountAmount = originalCratePrice * discountRate;
      const discountedCratePrice = originalCratePrice - unitDiscountAmount;

      const itemBaseTotal = baseProductPrice * item.quantity;
      const itemLabelTotal = labelChargePerCrate * item.quantity;
      const itemDiscountTotal = unitDiscountAmount * item.quantity;
      const itemNetTotal = discountedCratePrice * item.quantity;

      subtotalPrice += itemBaseTotal;
      labelChargesTotal += itemLabelTotal;
      bulkDiscountsTotal += itemDiscountTotal;
      totalCrates += item.quantity;
      if (isDiscountEligible) hasDiscountApplied = true;
      if (item.customLabelEnabled) customLabelActive = true;

      return {
        ...item,
        originalCratePrice,
        discountedCratePrice,
        isDiscountEligible,
        unitDiscountAmount,
        itemNetTotal
      };
    });

    return {
      itemsList,
      subtotalPrice,
      labelChargesTotal,
      bulkDiscountsTotal,
      totalCrates,
      hasDiscountApplied,
      customLabelActive,
      finalTotal: Math.max(0, subtotalPrice + labelChargesTotal - bulkDiscountsTotal)
    };
  }, [syncedCart]);

  // Applied coupon calculation
  const couponDiscountAmount = useMemo(() => {
    if (!appliedOffer) return 0;
    return (cartCalculations.finalTotal * appliedOffer.discount) / 100;
  }, [cartCalculations.finalTotal, appliedOffer]);

  const total = useMemo(() => {
    return Math.max(0, cartCalculations.finalTotal - couponDiscountAmount);
  }, [cartCalculations.finalTotal, couponDiscountAmount]);

  // Apply promo
  const handleApplyPromo = () => {
    setPromoError("");
    setPromoSuccess("");
    const matched = offers.find(
      (o) => o.code.toUpperCase() === promoCode.trim().toUpperCase()
    );
    if (matched) {
      setAppliedOffer(matched);
      setPromoSuccess(`Applied: ${matched.discount}% Discount!`);
      showToast(`Promo ${matched.code} applied successfully.`);
    } else {
      setPromoError("Invalid security promo key.");
    }
  };

  const handleRemovePromo = () => {
    setAppliedOffer(null);
    setPromoCode("");
    setPromoSuccess("");
  };

  // Handle price edits (Admin panel)
  const handleUpdatePrice = (e: React.FormEvent) => {
    e.preventDefault();
    const updatedPrice = parseFloat(newProductPrice);
    if (isNaN(updatedPrice) || updatedPrice <= 0) {
      showToast("Please enter a valid numeric price.");
      return;
    }

    setProducts((prev) =>
      prev.map((p) =>
        p.id === editingProductId ? { ...p, price: updatedPrice } : p
      )
    );
    
    const matchedProd = products.find((p) => p.id === editingProductId);
    showToast(`Updated ${matchedProd?.name} base price to $${updatedPrice.toFixed(2)}.`);
  };

  useEffect(() => {
    const activeProd = products.find((p) => p.id === editingProductId);
    if (activeProd) {
      setNewProductPrice(activeProd.price.toFixed(2));
    }
  }, [editingProductId, products]);

  // Place order (Customer storefront)
  const handleCheckout = (paymentMethod: "UPI" | "CARD") => {
    if (!customerName.trim()) {
      showToast("Please enter receiver signature name to verify route.");
      return;
    }
    if (syncedCart.length === 0) {
      showToast("Cart is empty.");
      return;
    }

    setCheckoutStep("scanning");
    
    setTimeout(() => {
      const generatedId = `TX-${Math.floor(1000 + Math.random() * 9000)}`;
      const summary = cartCalculations.itemsList
        .map((c) => `${c.quantity}x ${c.product.name.split(" ")[0]}${c.customLabelEnabled ? " (Custom)" : ""}`)
        .join(", ");
      
      const newOrder: Order = {
        id: generatedId,
        customerName: customerName.trim(),
        itemsSummary: summary,
        cratesOrdered: cartCalculations.totalCrates,
        customLabelStatus: cartCalculations.customLabelActive ? "Yes" : "No",
        discountApplied: cartCalculations.hasDiscountApplied ? "Yes" : "No",
        totalAmount: total,
        status: "Paid",
        time: "Just now"
      };

      setOrders((prev) => [newOrder, ...prev]);
      setLatestOrderId(generatedId);
      setCheckoutStep("success");
      setCart([]);
      setCustomerName("");
      setAppliedOffer(null);
      setPromoCode("");
      showToast(`Order ${generatedId} placed and synced successfully.`);
    }, 2500);
  };

  // Toggle employee attendance status from admin spreadsheet
  const handleToggleEmployeeStatus = (empId: string) => {
    const statuses: Array<"Present" | "On Route" | "Absent" | "Leave"> = ["Present", "On Route", "Absent", "Leave"];
    setEmployees((prev) =>
      prev.map((emp) => {
        if (emp.id === empId) {
          const currentIdx = statuses.indexOf(emp.status);
          const nextIdx = (currentIdx + 1) % statuses.length;
          const nextStatus = statuses[nextIdx];
          showToast(`Updated ${emp.name} status to ${nextStatus}.`);
          return {
            ...emp,
            status: nextStatus,
            // Simulating payroll deduction for absence
            monthlyPayout: nextStatus === "Absent" ? emp.baseSalary * 0.8 : emp.baseSalary
          };
        }
        return emp;
      })
    );
  };

  // Add offer
  const handleAddOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newOfferCode.trim()) return;
    
    const newOffer: Offer = {
      code: newOfferCode.trim().toUpperCase(),
      discount: newOfferDiscount,
      description: newOfferDesc || `${newOfferDiscount}% discount coupon code`
    };

    setOffers((prev) => [...prev, newOffer]);
    setShowAddOfferModal(false);
    setNewOfferCode("");
    setNewOfferDesc("");
    showToast(`Promo ${newOffer.code} has been deployed to the storefront.`);
  };

  // AI insights generator mock
  const handleTriggerForecast = () => {
    setIsAiLoading(true);

    setTimeout(() => {
      const totalCans = orders.filter(o => o.itemsSummary.includes("EcoPeti")).length;
      const totalCrates = orders.filter(o => o.itemsSummary.includes("AquaPeti")).length;
      
      let generatedInsight = "";
      if (totalCans > totalCrates) {
        generatedInsight = `AI Alert: Bulk EcoPeti 250ml orders surged by ${Math.floor(20 + Math.random() * 20)}%. We recommend increasing warehouse pre-packaging schedules today.`;
      } else {
        generatedInsight = `AI Alert: Custom Crate configurations have increased overall margin by ${Math.floor(10 + Math.random() * 15)}%. Promos are highly effective on bulk 1L orders.`;
      }

      setAiInsight(generatedInsight);
      setIsAiLoading(false);
      showToast("Gemini AI Engine has refreshed order insights.");
    }, 2000);
  };

  // DYNAMIC ERP BUSINESS INTEGRATION: Financial Calculations
  const erpMetrics = useMemo(() => {
    // 1. Total Revenue from live storefront orders
    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

    // 2. GST liability calculated dynamically at 18% of gross sales
    const gstCollected = totalRevenue * 0.18;

    // 3. Employee payroll expense calculated dynamically from staff ledger
    const employeePayouts = employees.reduce((sum, emp) => sum + emp.monthlyPayout, 0);

    // 4. Fixed operational overheads
    const waterFiltrationOverhead = 40.00;
    const packingMaterialsOverhead = 25.00;
    const fuelOverhead = 15.00;
    const fixedOverheads = waterFiltrationOverhead + packingMaterialsOverhead + fuelOverhead;

    // 5. Net Profit
    const netProfit = totalRevenue - gstCollected - employeePayouts - fixedOverheads;

    return {
      totalRevenue,
      gstCollected,
      employeePayouts,
      waterFiltrationOverhead,
      packingMaterialsOverhead,
      fuelOverhead,
      fixedOverheads,
      netProfit
    };
  }, [orders, employees]);

  return (
    <div className="flex-1 w-full min-h-screen relative font-sans flex flex-col justify-between overflow-hidden pb-10">
      
      {/* Toast Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className="fixed top-24 left-1/2 -translate-x-1/2 z-50 px-6 py-3 rounded-full bg-white/95 border border-sky-200 shadow-xl shadow-sky-200/50 flex items-center gap-3"
          >
            <span className="w-2.5 h-2.5 rounded-full bg-sky-500 animate-pulse" />
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
              {toastMessage}
            </span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Container */}
      <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex-1 flex flex-col">
        
        {/* Header - Glassmorphic Navigation */}
        <header className="sticky top-4 z-40 w-full mt-4 rounded-2xl glass-morphic py-4 px-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <motion.div
              animate={{ 
                scale: [1, 1.12, 1],
                filter: ["drop-shadow(0 0 2px rgba(14,165,233,0.2))", "drop-shadow(0 0 10px rgba(14,165,233,0.4))", "drop-shadow(0 0 2px rgba(14,165,233,0.2))"] 
              }}
              transition={{ repeat: Infinity, duration: 4 }}
              className="text-sky-500"
            >
              <Droplet className="w-8 h-8 fill-sky-200" />
            </motion.div>
            <div>
              <h1 className="text-xl font-black tracking-widest text-slate-800 flex items-center gap-1">
                AQUAFLUX
              </h1>
              <p className="text-[9px] uppercase tracking-widest text-sky-600/80 font-bold">
                LIGHT STABILITY HYDRATION
              </p>
            </div>
          </div>

          {/* SIMULATED ROLE-BASED ACCESS CONTROL SELECTOR */}
          <div className="flex items-center gap-3 bg-sky-50 border border-sky-100 rounded-2xl p-1.5 shadow-inner">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 pl-2 flex items-center gap-1 select-none">
              {userRole === "customer" ? <Shield className="w-3.5 h-3.5 text-emerald-500 fill-emerald-100" /> : <Key className="w-3.5 h-3.5 text-amber-500 fill-amber-100" />}
              RBAC Role:
            </span>
            <div className="relative flex items-center bg-white border border-slate-200 rounded-xl p-0.5 shadow-sm max-w-[240px]">
              <motion.div
                className="absolute top-0.5 bottom-0.5 rounded-lg bg-sky-100 border border-sky-300"
                animate={{
                  left: userRole === "customer" ? "2px" : "50%",
                  width: "calc(50% - 2px)"
                }}
                transition={{ type: "spring", stiffness: 350, damping: 28 }}
              />
              
              <button
                onClick={() => setUserRole("customer")}
                className="relative z-10 px-3 py-1 text-center text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                style={{ color: userRole === "customer" ? "#0284c7" : "#64748b" }}
              >
                Customer
              </button>
              
              <button
                onClick={() => setUserRole("admin")}
                className="relative z-10 px-3 py-1 text-center text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                style={{ color: userRole === "admin" ? "#0284c7" : "#64748b" }}
              >
                Admin Claim
              </button>
            </div>
          </div>
        </header>

        {/* View Layout Container */}
        <main className="mt-8 flex-1 flex flex-col justify-center">
          
          <AnimatePresence mode="wait">
            
            {/* 1. CUSTOMER STOREFRONT VIEW */}
            {userRole === "customer" && (
              <motion.div
                key="customer-storefront"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start pb-12"
              >
                {/* Storefront Products */}
                <div className="lg:col-span-2 flex flex-col gap-8">
                  
                  {/* Hero Information Widget */}
                  <div className="rounded-2xl glass-morphic overflow-hidden p-6 relative flex flex-col justify-center min-h-[120px] shadow-lg shadow-sky-100/50">
                    <div className="absolute top-0 right-0 p-8 opacity-5 pointer-events-none text-sky-400">
                      <Droplet className="w-36 h-36" />
                    </div>
                    <div className="relative z-10 max-w-xl">
                      <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 text-[9px] font-bold text-emerald-700 uppercase tracking-widest mb-3">
                        <Sparkle className="w-3.5 h-3.5 text-emerald-500 fill-emerald-100" />
                        Bulk Crate Pricing Active
                      </div>
                      <h2 className="text-xl font-extrabold text-slate-800 tracking-tight leading-tight">
                        Commercial Crate Delivery Matrix
                      </h2>
                      <p className="text-slate-500 text-xs mt-1 leading-relaxed">
                        Enforced Crate-Only packaging. <span className="text-emerald-600 font-bold">Buy 3 or more crates of any product configuration to unlock a 25% bulk discount automatically!</span>
                      </p>
                    </div>
                  </div>

                  {/* Customer Product Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {products.map((prod) => {
                      const qty = catalogQuantities[prod.id] || 1;
                      const hasDiscount = qty >= 3;
                      const originalUnit = prod.price;
                      const discountedUnit = prod.price * 0.75;
                      
                      return (
                        <motion.div
                          key={prod.id}
                          className="rounded-2xl glass-morphic p-6 flex flex-col justify-between group relative overflow-hidden bg-white/70 shadow-md shadow-sky-100/40"
                        >
                          <div className="absolute inset-0 bg-gradient-to-br from-sky-300/5 to-cyan-300/5 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                          {/* Product Image Floating Animation */}
                          <div className="relative w-full h-48 flex items-center justify-center mb-4 overflow-hidden rounded-xl bg-slate-50 border border-slate-100">
                            <motion.div
                              animate={{ y: [0, -8, 0] }}
                              transition={{
                                repeat: Infinity,
                                duration: prod.id === "can-250ml" ? 4 : 3.4,
                                ease: "easeInOut"
                              }}
                              className="relative w-36 h-36 flex items-center justify-center p-2 filter drop-shadow(0 4px 6px rgba(14, 165, 233, 0.15)) group-hover:drop-shadow(0 8px 16px rgba(14, 165, 233, 0.25)) transition-all duration-300"
                            >
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="max-w-full max-h-full object-contain"
                              />
                            </motion.div>

                            <div className="absolute top-2 right-2 px-2 py-0.5 rounded bg-white/90 border border-sky-100 text-[9px] text-sky-600 font-mono tracking-wider uppercase font-bold">
                              Box Packaging
                            </div>
                          </div>

                          {/* Info details */}
                          <div>
                            <span className="text-[10px] uppercase font-bold text-sky-600 tracking-wider">
                              {prod.size}
                            </span>
                            <h3 className="text-lg font-bold text-slate-800 mt-0.5">
                              {prod.name}
                            </h3>
                            <p className="text-[11px] text-sky-600 font-bold mb-2">
                              {prod.subName}
                            </p>
                            <p className="text-xs text-slate-500 leading-relaxed mb-4 min-h-[48px]">
                              {prod.description}
                            </p>
                          </div>

                          {/* Quantity Selector */}
                          <div className="flex items-center justify-between mb-4 bg-sky-50/50 p-2.5 rounded-xl border border-sky-100/50">
                            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider select-none">
                              Select Quantity:
                            </span>
                            <div className="flex items-center gap-2 bg-white border border-sky-200 rounded-lg p-0.5 shadow-sm">
                              <button
                                onClick={() => handleAdjustCatalogQty(prod.id, -1)}
                                className="p-1 hover:text-sky-500 text-slate-400 transition-colors"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="text-xs font-mono font-bold text-slate-800 px-2 min-w-[16px] text-center">
                                {qty}
                              </span>
                              <button
                                onClick={() => handleAdjustCatalogQty(prod.id, 1)}
                                className="p-1 hover:text-sky-500 text-slate-400 transition-colors"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Bottom Row showing conditional Bulk Discount */}
                          <div className="flex items-center justify-between mt-auto pt-4 border-t border-sky-100">
                            <div>
                              <span className="text-[9px] text-slate-400 uppercase tracking-widest block font-bold">
                                Unit Crate Price
                              </span>
                              <div className="flex items-baseline gap-1.5">
                                {hasDiscount ? (
                                  <>
                                    <span className="text-sm line-through text-slate-400 font-mono">
                                      ${originalUnit.toFixed(2)}
                                    </span>
                                    <span className="text-xl font-black text-emerald-500 font-mono">
                                      ${discountedUnit.toFixed(2)}
                                    </span>
                                  </>
                                ) : (
                                  <span className="text-xl font-black text-slate-800 font-mono">
                                    ${originalUnit.toFixed(2)}
                                  </span>
                                )}
                              </div>
                            </div>
                            <motion.button
                              whileTap={{ scale: 0.95 }}
                              onClick={() => handleAddStandardToCart(prod)}
                              className="px-4 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs uppercase tracking-wider cursor-pointer border border-sky-400/20 hover:border-sky-300 transition-all flex items-center gap-1.5 shadow-md shadow-sky-200 hover:shadow-lg hover:shadow-sky-300/30"
                            >
                              <ShoppingCart className="w-3.5 h-3.5" />
                              Add Crate(s)
                            </motion.button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>

                  {/* CUSTOM LABEL STUDIO SECTION */}
                  <div className="rounded-2xl glass-morphic bg-white/80 p-6 border border-sky-200 shadow-xl shadow-sky-100/50">
                    <div className="flex items-center gap-2 pb-4 mb-6 border-b border-sky-100">
                      <Sparkles className="w-5 h-5 text-sky-500 fill-sky-100" />
                      <div>
                        <h3 className="text-md font-extrabold text-slate-800 uppercase tracking-wider">
                          Custom Label Studio (AI 3D Label Preview)
                        </h3>
                        <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold block">
                          Design custom pamphlets or labels wrapping the bottles
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                      <div className="space-y-4">
                        <div>
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                            Choose Base Product Crate
                          </label>
                          <select
                            value={selectedCustomizeProductId}
                            onChange={(e) => setSelectedCustomizeProductId(e.target.value)}
                            className="w-full bg-slate-50 border border-sky-200 focus:border-sky-400 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none"
                          >
                            {products.map((p) => (
                              <option key={p.id} value={p.id}>
                                {p.name}
                              </option>
                            ))}
                          </select>
                        </div>

                        {/* Label Type Toggle */}
                        <div className="bg-slate-50 p-3 rounded-xl border border-sky-100 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-xs font-bold text-slate-700">
                              Custom Brand Pamphlet
                            </span>
                            <div className="relative flex items-center bg-white border border-slate-200 rounded-lg p-0.5 shadow-sm">
                              <button
                                type="button"
                                onClick={() => setCustomLabelActive(false)}
                                className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-md transition-colors ${!customLabelActive ? "bg-sky-100 text-sky-600" : "text-slate-500 hover:text-slate-700"}`}
                              >
                                Standard
                              </button>
                              <button
                                type="button"
                                onClick={() => setCustomLabelActive(true)}
                                className={`px-2.5 py-1 text-[10px] font-bold uppercase rounded-md transition-colors ${customLabelActive ? "bg-sky-100 text-sky-600" : "text-slate-500 hover:text-slate-700"}`}
                              >
                                Custom (+$1.50)
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Expand Customize Details if Active */}
                        <AnimatePresence>
                          {customLabelActive && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: "auto" }}
                              exit={{ opacity: 0, height: 0 }}
                              className="space-y-3 pt-1"
                            >
                              <div>
                                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                                  Label Custom Text (Max 24 chars)
                                </label>
                                <input
                                  type="text"
                                  maxLength={24}
                                  value={customLabelText}
                                  onChange={(e) => setCustomLabelText(e.target.value)}
                                  className="w-full bg-slate-50 border border-sky-200 focus:border-sky-400 rounded-xl py-2 px-3 text-xs text-slate-800 focus:outline-none font-mono"
                                />
                              </div>

                              <div>
                                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1.5">
                                  Label Background Color
                                </label>
                                <div className="flex items-center gap-2">
                                  {LABEL_COLORS.map((color) => (
                                    <button
                                      key={color.name}
                                      type="button"
                                      onClick={() => setCustomLabelBg(color)}
                                      className={`w-6 h-6 rounded-full cursor-pointer transition-all border ${customLabelBg.name === color.name ? "border-slate-800 scale-110 shadow-md" : "border-transparent opacity-75 hover:opacity-100"}`}
                                      style={{ backgroundColor: color.hex }}
                                      title={color.name}
                                    />
                                  ))}
                                </div>
                              </div>

                              <div className="grid grid-cols-2 gap-3">
                                <div>
                                  <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                                    Label Text Color
                                  </label>
                                  <select
                                    value={customLabelTextColor}
                                    onChange={(e) => setCustomLabelTextColor(e.target.value)}
                                    className="w-full bg-slate-50 border border-sky-200 focus:border-sky-400 rounded-xl py-1.5 px-3 text-xs text-slate-800 focus:outline-none"
                                  >
                                    <option value="#ffffff">White</option>
                                    <option value="#0f172a">Slate Black</option>
                                    <option value="#fcd34d">Amber Gold</option>
                                  </select>
                                </div>

                                <div className="flex items-center pt-4 pl-1">
                                  <label className="flex items-center gap-2 text-xs font-bold text-slate-700 cursor-pointer select-none">
                                    <input
                                      type="checkbox"
                                      checked={customLabelLogo}
                                      onChange={(e) => setCustomLabelLogo(e.target.checked)}
                                      className="rounded text-sky-500 border-sky-300 focus:ring-sky-400 w-4 h-4 cursor-pointer"
                                    />
                                    Include Glow Logo
                                  </label>
                                </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        {/* Add customized unit to cart */}
                        <div className="pt-2 border-t border-sky-100">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                              Selected Quantity:
                            </span>
                            <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-lg p-0.5">
                              <button
                                onClick={() => handleAdjustCatalogQty(selectedCustomizeProductId, -1)}
                                className="p-1 hover:text-sky-500 text-slate-500 transition-colors"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="text-xs font-mono font-bold text-slate-800 px-2">
                                {catalogQuantities[selectedCustomizeProductId] || 1}
                              </span>
                              <button
                                onClick={() => handleAdjustCatalogQty(selectedCustomizeProductId, 1)}
                                className="p-1 hover:text-sky-500 text-slate-500 transition-colors"
                              >
                                <Plus className="w-3 h-3" />
                              </button>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={handleAddCustomToCart}
                            className="w-full py-3 rounded-xl bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs uppercase tracking-wider cursor-pointer border border-sky-400 transition-all flex items-center justify-center gap-2 shadow-lg shadow-sky-200"
                          >
                            <ShoppingCart className="w-4 h-4" />
                            Add Custom Crate to Order
                          </button>
                        </div>
                      </div>

                      {/* Right: AI 3D Preview Box */}
                      <div className="flex flex-col items-center justify-center p-6 bg-gradient-to-b from-sky-50/50 to-cyan-50/50 rounded-2xl border border-sky-100 min-h-[300px] relative shadow-inner">
                        <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-sky-100 border border-sky-200 text-[8px] font-mono tracking-wider uppercase text-sky-600 font-bold">
                          AI 3D Preview Engine
                        </div>

                        {/* Floating anti-gravity bottle */}
                        <motion.div
                          animate={{
                            y: [0, -12, 0],
                            rotateY: [0, 8, -8, 0]
                          }}
                          transition={{
                            repeat: Infinity,
                            duration: 3.5,
                            ease: "easeInOut"
                          }}
                          style={{ perspective: 600 }}
                          className="w-24 h-56 relative flex flex-col items-center justify-center z-10"
                        >
                          {/* Cap */}
                          <div className="w-8 h-5 bg-sky-500 rounded-t-lg border-b border-sky-600 flex flex-col justify-between p-0.5 shadow-inner">
                            <div className="w-full h-0.5 bg-sky-400/40" />
                            <div className="w-full h-0.5 bg-sky-400/40" />
                            <div className="w-full h-0.5 bg-sky-400/40" />
                          </div>

                          {/* Neck */}
                          <div className="w-12 h-8 bg-gradient-to-r from-sky-200/50 via-white/80 to-sky-300/50 border-x border-sky-200/30 clip-neck" />

                          {/* Bottle Body */}
                          <div className="w-20 h-40 bg-gradient-to-r from-sky-100/60 via-white/80 to-sky-200/60 rounded-b-2xl border border-sky-200/40 relative flex flex-col justify-center items-center shadow-lg overflow-hidden">
                            
                            <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-cyan-200/40 to-sky-200/20 rounded-b-xl" />
                            <div className="absolute top-0 bottom-0 left-2 w-1.5 bg-white/40 filter blur-xs" />
                            <div className="absolute top-0 bottom-0 right-2 w-1 bg-sky-200/30 filter blur-xs" />

                            {/* Label band wrapper */}
                            <AnimatePresence mode="wait">
                              {customLabelActive ? (
                                <motion.div
                                  key="custom-label"
                                  initial={{ opacity: 0, scaleY: 0.8 }}
                                  animate={{ opacity: 1, scaleY: 1 }}
                                  exit={{ opacity: 0, scaleY: 0.8 }}
                                  className="absolute left-0 right-0 h-14 flex flex-col items-center justify-center p-1 overflow-hidden shadow-inner select-none transition-all duration-300"
                                  style={{ backgroundColor: customLabelBg.hex }}
                                >
                                  <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-black/20 pointer-events-none" />
                                  {customLabelLogo && (
                                    <Droplet className="w-3.5 h-3.5 fill-white/20 stroke-[2.5] animate-pulse mb-0.5" style={{ color: customLabelTextColor }} />
                                  )}
                                  <span
                                    className="text-[8px] font-black tracking-widest text-center truncate w-full uppercase font-mono px-0.5"
                                    style={{ color: customLabelTextColor }}
                                  >
                                    {customLabelText || "AQUA"}
                                  </span>
                                </motion.div>
                              ) : (
                                <motion.div
                                  key="standard-label"
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  className="absolute left-0 right-0 h-14 bg-sky-400 flex flex-col items-center justify-center p-1 shadow-inner select-none"
                                >
                                  <div className="absolute inset-0 bg-gradient-to-r from-black/15 via-transparent to-black/15 pointer-events-none" />
                                  <Droplet className="w-4 h-4 text-white fill-white/20" />
                                  <span className="text-[8px] font-black tracking-widest text-white uppercase font-mono mt-0.5">
                                    AQUAFLUX
                                  </span>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </motion.div>

                        <motion.div
                          animate={{
                            scale: [1, 0.85, 1],
                            opacity: [0.3, 0.15, 0.3]
                          }}
                          transition={{
                            repeat: Infinity,
                            duration: 3.5,
                            ease: "easeInOut"
                          }}
                          className="w-16 h-2 rounded-full bg-sky-200/50 filter blur-xs mt-3 relative z-0"
                        />

                        <div className="text-[10px] text-slate-400 font-medium text-center max-w-[200px] mt-4 leading-normal">
                          {customLabelActive ? (
                            <span>Custom pamphlet: <span className="text-sky-600 font-bold">{customLabelBg.name}</span> background with <span className="font-bold font-mono">{customLabelText || "AQUAFLUX"}</span> text wrap.</span>
                          ) : (
                            <span>Standard factory issue AQUAFLUX label wrapper.</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Right Column: Checkout & Cart Panel */}
                <div className="rounded-2xl glass-morphic p-6 flex flex-col h-full sticky top-28 bg-white/70 shadow-lg shadow-sky-100/50">
                  <div className="flex items-center gap-2 border-b border-sky-100 pb-4 mb-4">
                    <ShoppingCart className="w-5 h-5 text-sky-500" />
                    <h3 className="text-md font-bold text-slate-800 uppercase tracking-wider">
                      Dispatch Order Route
                    </h3>
                  </div>

                  {syncedCart.length === 0 ? (
                    <div className="flex-1 py-16 flex flex-col items-center justify-center text-center">
                      <motion.div
                        animate={{ y: [0, -6, 0] }}
                        transition={{ repeat: Infinity, duration: 2.8, ease: "easeInOut" }}
                        className="text-slate-300 mb-3"
                      >
                        <Droplet className="w-12 h-12 stroke-[1.5] text-sky-300" />
                      </motion.div>
                      <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">
                        Cart Is Empty
                      </p>
                      <p className="text-xs text-slate-400 mt-1 max-w-[200px]">
                        Add box/crate configurations to deploy delivery trucks.
                      </p>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col justify-between">
                      {/* Cart List */}
                      <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
                        {cartCalculations.itemsList.map((item) => (
                          <motion.div
                            key={item.id}
                            initial={{ opacity: 0, x: -10 }}
                            animate={{ opacity: 1, x: 0 }}
                            className="flex flex-col p-3.5 rounded-xl bg-slate-50 border border-sky-100/50 gap-2"
                          >
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2.5">
                                <div className="w-10 h-10 rounded-lg bg-white border border-sky-100 flex items-center justify-center p-1 shrink-0">
                                  <img
                                    src={item.product.image}
                                    alt={item.product.name}
                                    className="max-w-full max-h-full object-contain"
                                  />
                                </div>
                                <div>
                                  <h4 className="text-xs font-bold text-slate-800 leading-tight">
                                    {item.product.name}
                                  </h4>
                                  <span className="text-[9px] text-slate-400 font-bold block mt-0.5">
                                    {item.customLabelEnabled ? (
                                      <span className="text-sky-600 bg-sky-50 border border-sky-100 rounded px-1 py-0.2">
                                        Custom Label: "{item.labelText}"
                                      </span>
                                    ) : (
                                      "Standard Label"
                                    )}
                                  </span>
                                </div>
                              </div>

                              <div className="flex items-center gap-1 bg-white border border-sky-200 rounded-lg p-0.5">
                                <button
                                  onClick={() => updateQuantity(item.id, -1)}
                                  className="p-0.5 hover:text-sky-500 text-slate-400 transition-colors"
                                >
                                  <Minus className="w-3 h-3" />
                                </button>
                                <span className="text-xs font-mono font-bold text-slate-800 px-1.5">
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => updateQuantity(item.id, 1)}
                                  className="p-0.5 hover:text-sky-500 text-slate-400 transition-colors"
                                >
                                  <Plus className="w-3 h-3" />
                                </button>
                              </div>
                            </div>

                            <div className="flex justify-between items-center text-[10px] pt-2 border-t border-slate-200/50">
                              <div className="text-slate-400 space-y-0.5">
                                <div>Base Price: ${item.product.price.toFixed(2)}/u</div>
                                {item.customLabelEnabled && (
                                  <div>Label Charge: +$1.50/u</div>
                                )}
                              </div>
                              <div className="text-right">
                                {item.isDiscountEligible ? (
                                  <div>
                                    <span className="line-through text-slate-400 mr-1.5 font-mono">
                                      ${(item.originalCratePrice * item.quantity).toFixed(2)}
                                    </span>
                                    <span className="text-emerald-600 font-bold font-mono">
                                      ${item.itemNetTotal.toFixed(2)}
                                    </span>
                                    <span className="text-[8px] block font-black uppercase text-emerald-500">
                                      Bulk 25% Off
                                    </span>
                                  </div>
                                ) : (
                                  <span className="font-bold text-slate-700 font-mono">
                                    ${item.itemNetTotal.toFixed(2)}
                                  </span>
                                )}
                              </div>
                            </div>
                          </motion.div>
                        ))}
                      </div>

                      {/* Promo Section */}
                      <div className="border-t border-sky-100 pt-4 mt-4 space-y-2">
                        <div className="flex gap-2">
                          <div className="relative flex-1">
                            <input
                              type="text"
                              placeholder="SECURITY PROMO KEY"
                              value={promoCode}
                              onChange={(e) => setPromoCode(e.target.value)}
                              className="w-full bg-slate-50 border border-sky-200 focus:border-sky-400 rounded-xl py-2 pl-8 pr-3 text-xs text-slate-800 font-mono uppercase tracking-widest placeholder-slate-400 focus:outline-none"
                            />
                            <Percent className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-sky-400/50" />
                          </div>
                          {appliedOffer ? (
                            <button
                              onClick={handleRemovePromo}
                              className="px-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-red-500 border border-red-200 transition-colors cursor-pointer"
                            >
                              Reset
                            </button>
                          ) : (
                            <button
                              onClick={handleApplyPromo}
                              className="px-4 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-sky-600 border border-sky-200 transition-colors cursor-pointer"
                            >
                              Apply
                            </button>
                          )}
                        </div>
                        {promoError && (
                          <p className="text-[10px] text-red-500 font-mono flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3 text-red-400" /> {promoError}
                          </p>
                        )}
                        {promoSuccess && (
                          <p className="text-[10px] text-sky-600 font-mono flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-sky-500" /> {promoSuccess}
                          </p>
                        )}
                      </div>

                      {/* Detailed calculations summary */}
                      <div className="mt-4 pt-4 border-t border-sky-100 space-y-2">
                        <div className="flex justify-between text-xs text-slate-500">
                          <span>Base Crates Total</span>
                          <span className="font-mono text-slate-800">${cartCalculations.subtotalPrice.toFixed(2)}</span>
                        </div>
                        
                        {cartCalculations.labelChargesTotal > 0 && (
                          <div className="flex justify-between text-xs text-slate-500">
                            <span>Custom Label Surcharges</span>
                            <span className="font-mono text-slate-800">+${cartCalculations.labelChargesTotal.toFixed(2)}</span>
                          </div>
                        )}

                        {cartCalculations.bulkDiscountsTotal > 0 && (
                          <div className="flex justify-between text-xs text-emerald-600 font-bold">
                            <span>Automatic Bulk Discount (25%)</span>
                            <span className="font-mono">-${cartCalculations.bulkDiscountsTotal.toFixed(2)}</span>
                          </div>
                        )}

                        {appliedOffer && (
                          <div className="flex justify-between text-xs text-sky-600 font-bold">
                            <span>Promo Discount ({appliedOffer.discount}%)</span>
                            <span className="font-mono">-${couponDiscountAmount.toFixed(2)}</span>
                          </div>
                        )}

                        <div className="flex justify-between items-center text-sm font-bold text-slate-800 pt-2 border-t border-slate-200/50">
                          <span>Net Cargo Freight</span>
                          <span className="text-lg font-black text-sky-600 font-mono">
                            ${total.toFixed(2)}
                          </span>
                        </div>

                        <div className="pt-2">
                          <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                            Receiver Signature (Name)
                          </label>
                          <div className="relative">
                            <input
                              type="text"
                              placeholder="e.g. Cyberdyne Labs"
                              value={customerName}
                              onChange={(e) => setCustomerName(e.target.value)}
                              className="w-full bg-slate-50 border border-sky-200 focus:border-sky-400 rounded-xl py-2 pl-8 pr-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
                            />
                            <User className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-sky-400/50" />
                          </div>
                        </div>

                        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 flex gap-2 items-start">
                          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5 animate-pulse" />
                          <div>
                            <span className="text-[10px] font-black uppercase text-emerald-700 tracking-wider block">
                              100% Hack-Free Secure Route
                            </span>
                            <span className="text-[9px] text-slate-500 block leading-tight">
                              Cryptographic key authentication verifies delivery dispatch and logs all route vectors.
                            </span>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-3 pt-2">
                          <button
                            onClick={() => handleCheckout("UPI")}
                            disabled={checkoutStep === "scanning"}
                            className="py-2.5 px-3 rounded-xl bg-white border border-sky-300 hover:border-sky-400 hover:bg-slate-50 text-xs font-extrabold uppercase tracking-widest text-sky-600 flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
                          >
                            <CreditCard className="w-3.5 h-3.5" />
                            UPI
                          </button>
                          <button
                            onClick={() => handleCheckout("CARD")}
                            disabled={checkoutStep === "scanning"}
                            className="py-2.5 px-3 rounded-xl bg-white border border-sky-300 hover:border-sky-400 hover:bg-slate-50 text-xs font-extrabold uppercase tracking-widest text-sky-600 flex items-center justify-center gap-1.5 cursor-pointer transition-all disabled:opacity-50"
                          >
                            <Lock className="w-3.5 h-3.5" />
                            CARD
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* 2. ADMIN VIEW (UPGRADED MINI-ERP) */}
            {userRole === "admin" && (
              <motion.div
                key="admin-dashboard-erp"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                transition={{ duration: 0.35, ease: "easeInOut" }}
                className="flex flex-col lg:flex-row gap-6 items-start pb-12"
              >
                {/* Sleek Sidebar Navigation for Admin ERP */}
                <aside className="w-full lg:w-64 rounded-2xl glass-morphic bg-white/70 p-4 shrink-0 flex flex-col gap-4 shadow-md shadow-sky-100/40">
                  <div className="px-2 pb-2 mb-2 border-b border-sky-100 flex items-center gap-2">
                    <LayoutDashboard className="w-4 h-4 text-sky-600" />
                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-700">
                      AQUAFLUX ERP v1.2
                    </span>
                  </div>

                  {/* Nav Links */}
                  <nav className="flex flex-row lg:flex-col gap-1.5 w-full overflow-x-auto lg:overflow-x-visible">
                    {[
                      { id: "orders", label: "Orders Ledger", icon: FileSpreadsheet, color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
                      { id: "employees", label: "Employee Roster", icon: Users, color: "text-sky-600 bg-sky-50 border-sky-200" },
                      { id: "financials", label: "Financials (P&L)", icon: Coins, color: "text-indigo-600 bg-indigo-50 border-indigo-200" }
                    ].map((tab) => {
                      const isActive = adminActiveTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => setAdminActiveTab(tab.id as any)}
                          className={`flex items-center gap-2.5 px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider text-left transition-all w-full cursor-pointer whitespace-nowrap border ${isActive ? "bg-white text-sky-600 border-sky-200 shadow-sm" : "bg-transparent text-slate-500 border-transparent hover:bg-slate-100/50"}`}
                        >
                          <tab.icon className={`w-4 h-4 ${isActive ? tab.color.split(" ")[0] : "text-slate-400"}`} />
                          {tab.label}
                        </button>
                      );
                    })}
                  </nav>

                  {/* Admin controls nested inside sidebar */}
                  <div className="hidden lg:flex flex-col gap-4 mt-6 pt-4 border-t border-sky-100">
                    {/* Catalog Price edit */}
                    <form onSubmit={handleUpdatePrice} className="space-y-2 bg-slate-50 p-3 rounded-xl border border-sky-100">
                      <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">
                        Quick Base Price
                      </span>
                      <select
                        value={editingProductId}
                        onChange={(e) => setEditingProductId(e.target.value)}
                        className="w-full bg-white border border-sky-200 rounded-lg py-1 px-2 text-[10px] text-slate-700 focus:outline-none"
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name.split(" ")[0]} (${p.price.toFixed(2)})
                          </option>
                        ))}
                      </select>
                      <div className="relative">
                        <input
                          type="text"
                          value={newProductPrice}
                          onChange={(e) => setNewProductPrice(e.target.value)}
                          className="w-full bg-white border border-sky-200 rounded-lg py-1 pl-6 pr-2 text-[10px] font-mono text-slate-800 focus:outline-none"
                        />
                        <DollarSign className="absolute left-1.5 top-1.5 w-3 h-3 text-sky-500" />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-1 bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-[9px] uppercase tracking-wider rounded-lg transition-colors cursor-pointer"
                      >
                        Push Edit
                      </button>
                    </form>
                  </div>
                </aside>

                {/* Main Content Area showing Excel spreadsheet based on active ERP tab */}
                <div className="flex-1 w-full flex flex-col gap-6">
                  
                  <AnimatePresence mode="wait">
                    
                    {/* SECTION 1: ORDERS SHEET TAB */}
                    {adminActiveTab === "orders" && (
                      <motion.div
                        key="orders-sheet"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="rounded-2xl glass-morphic overflow-hidden flex flex-col border border-emerald-200 bg-white/70 shadow-lg shadow-sky-100/50"
                      >
                        <div className="bg-emerald-50 border-b border-emerald-200 py-3.5 px-6 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <FileSpreadsheet className="w-5 h-5 text-emerald-600" />
                            <div>
                              <h3 className="text-xs font-black uppercase text-emerald-800 tracking-wider">
                                Order Registry matrix (Sheet1)
                              </h3>
                              <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold block">
                                Status: Realtime Synchronized with Storefront Checkouts
                              </span>
                            </div>
                          </div>
                          <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-100 text-emerald-700 border border-emerald-200 font-bold uppercase tracking-wider">
                            Live Sync: OK
                          </span>
                        </div>

                        {/* Excel cells mapping order logs */}
                        <div className="excel-grid overflow-x-auto min-h-[350px]">
                          <table className="w-full text-left border-collapse text-xs font-mono">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 select-none">
                                <th className="py-2 px-3 border-r border-slate-200 font-bold text-center w-8 bg-slate-100"></th>
                                <th className="py-2 px-4 border-r border-slate-200 font-bold">A: ORDER ID</th>
                                <th className="py-2 px-4 border-r border-slate-200 font-bold">B: CUSTOMER</th>
                                <th className="py-2 px-4 border-r border-slate-200 font-bold">C: CRATES</th>
                                <th className="py-2 px-4 border-r border-slate-200 font-bold">D: CUSTOM LABEL?</th>
                                <th className="py-2 px-4 border-r border-slate-200 font-bold">E: BULK DISCOUNT?</th>
                                <th className="py-2 px-4 font-bold">F: TOTAL AMOUNT</th>
                              </tr>
                            </thead>
                            <tbody>
                              {orders.map((order, idx) => (
                                <tr
                                  key={order.id}
                                  className="border-b border-slate-200 hover:bg-sky-50 transition-colors group"
                                >
                                  <td className="py-2 px-3 border-r border-slate-200 bg-slate-50 text-slate-400 text-center select-none font-bold">
                                    {idx + 1}
                                  </td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 font-bold text-slate-800 group-hover:text-sky-600 transition-colors">
                                    {order.id}
                                  </td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-slate-600">
                                    {order.customerName}
                                  </td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-sky-700 font-bold">
                                    {order.cratesOrdered} Crate(s)
                                  </td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-slate-600">
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${order.customLabelStatus === "Yes" ? "bg-sky-50 text-sky-600 border border-sky-100" : "bg-slate-100 text-slate-400"}`}>
                                      {order.customLabelStatus}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-slate-600">
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${order.discountApplied === "Yes" ? "bg-emerald-50 text-emerald-600 border border-emerald-100" : "bg-slate-100 text-slate-400"}`}>
                                      {order.discountApplied === "Yes" ? "Yes (25% Off)" : "No"}
                                    </span>
                                  </td>
                                  <td className="py-2.5 px-4 text-emerald-600 font-bold font-mono">
                                    ${order.totalAmount.toFixed(2)}
                                  </td>
                                </tr>
                              ))}
                              {[...Array(5)].map((_, i) => (
                                <tr key={`blank-${i}`} className="border-b border-slate-100 select-none">
                                  <td className="py-2 px-3 border-r border-slate-100 bg-slate-50 text-slate-300 text-center font-bold">
                                    {orders.length + i + 1}
                                  </td>
                                  <td className="py-2 px-4 border-r border-slate-100"></td>
                                  <td className="py-2 px-4 border-r border-slate-100"></td>
                                  <td className="py-2 px-4 border-r border-slate-100"></td>
                                  <td className="py-2 px-4 border-r border-slate-100"></td>
                                  <td className="py-2 px-4 border-r border-slate-100"></td>
                                  <td className="py-2 px-4"></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </motion.div>
                    )}

                    {/* SECTION 2: EMPLOYEE MANAGEMENT SHEET TAB */}
                    {adminActiveTab === "employees" && (
                      <motion.div
                        key="employees-sheet"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="rounded-2xl glass-morphic overflow-hidden flex flex-col border border-sky-200 bg-white/70 shadow-lg shadow-sky-100/50"
                      >
                        <div className="bg-sky-50 border-b border-sky-200 py-3.5 px-6 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <Users className="w-5 h-5 text-sky-600" />
                            <div>
                              <h3 className="text-xs font-black uppercase text-sky-800 tracking-wider">
                                Staff Payroll & Attendance Roster (Sheet2)
                              </h3>
                              <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold block">
                                Status: Active. Click status in cells to cycle attendance live.
                              </span>
                            </div>
                          </div>
                          <span className="text-[9px] px-2 py-0.5 rounded bg-sky-100 text-sky-700 border border-sky-200 font-bold uppercase tracking-wider">
                            Roster: Active
                          </span>
                        </div>

                        {/* Excel spreadsheet table layout */}
                        <div className="excel-grid overflow-x-auto min-h-[350px]">
                          <table className="w-full text-left border-collapse text-xs font-mono">
                            <thead>
                              <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 select-none">
                                <th className="py-2 px-3 border-r border-slate-200 font-bold text-center w-8 bg-slate-100"></th>
                                <th className="py-2 px-4 border-r border-slate-200 font-bold">A: STAFF NAME</th>
                                <th className="py-2 px-4 border-r border-slate-200 font-bold">B: OPERATIONAL ROLE</th>
                                <th className="py-2 px-4 border-r border-slate-200 font-bold">C: attendance STATUS</th>
                                <th className="py-2 px-4 border-r border-slate-200 font-bold">D: BASE MONTHLY SALARY</th>
                                <th className="py-2 px-4 font-bold">E: CALCULATED PAYOUT</th>
                              </tr>
                            </thead>
                            <tbody>
                              {employees.map((emp, idx) => {
                                // Status styling classes
                                let statusClass = "";
                                if (emp.status === "Present") statusClass = "bg-emerald-50 text-emerald-600 border-emerald-200";
                                else if (emp.status === "On Route") statusClass = "bg-sky-50 text-sky-600 border-sky-200";
                                else if (emp.status === "Leave") statusClass = "bg-amber-50 text-amber-600 border-amber-200";
                                else statusClass = "bg-red-50 text-red-600 border-red-200";

                                return (
                                  <tr
                                    key={emp.id}
                                    className="border-b border-slate-200 hover:bg-sky-50 transition-colors group"
                                  >
                                    <td className="py-2 px-3 border-r border-slate-200 bg-slate-50 text-slate-400 text-center select-none font-bold">
                                      {idx + 1}
                                    </td>
                                    <td className="py-2.5 px-4 border-r border-slate-200 font-bold text-slate-800">
                                      {emp.name}
                                    </td>
                                    <td className="py-2.5 px-4 border-r border-slate-200 text-slate-600">
                                      {emp.role}
                                    </td>
                                    <td className="py-2.5 px-4 border-r border-slate-200">
                                      <button
                                        onClick={() => handleToggleEmployeeStatus(emp.id)}
                                        className={`px-2 py-0.5 border rounded text-[10px] font-bold cursor-pointer transition-all flex items-center gap-1 ${statusClass}`}
                                      >
                                        <Clock className="w-3 h-3" />
                                        {emp.status}
                                      </button>
                                    </td>
                                    <td className="py-2.5 px-4 border-r border-slate-200 text-slate-600 font-mono">
                                      ${emp.baseSalary.toFixed(2)}
                                    </td>
                                    <td className="py-2.5 px-4 font-bold text-slate-800 font-mono">
                                      ${emp.monthlyPayout.toFixed(2)}
                                      {emp.status === "Absent" && (
                                        <span className="text-[8px] text-red-500 font-bold block uppercase mt-0.5">
                                          *Deducted (Absence)
                                        </span>
                                      )}
                                    </td>
                                  </tr>
                                );
                              })}
                              {[...Array(4)].map((_, i) => (
                                <tr key={`blank-${i}`} className="border-b border-slate-100 select-none">
                                  <td className="py-2 px-3 border-r border-slate-100 bg-slate-50 text-slate-300 text-center font-bold">
                                    {employees.length + i + 1}
                                  </td>
                                  <td className="py-2 px-4 border-r border-slate-100"></td>
                                  <td className="py-2 px-4 border-r border-slate-100"></td>
                                  <td className="py-2 px-4 border-r border-slate-100"></td>
                                  <td className="py-2 px-4 border-r border-slate-100"></td>
                                  <td className="py-2 px-4"></td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </motion.div>
                    )}

                    {/* SECTION 3: FINANCIALS & P&L SHEET TAB */}
                    {adminActiveTab === "financials" && (
                      <motion.div
                        key="financials-sheet"
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className="flex flex-col gap-6"
                      >
                        {/* Summary ERP Cards */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                          {[
                            { label: "Gross Revenue", val: `$${erpMetrics.totalRevenue.toFixed(2)}`, icon: DollarSign, color: "text-emerald-600 bg-emerald-50 border-emerald-200" },
                            { label: "GST Liability (18%)", val: `$${erpMetrics.gstCollected.toFixed(2)}`, icon: Sparkles, color: "text-amber-600 bg-amber-50 border-amber-200" },
                            { label: "Employee Payroll", val: `$${erpMetrics.employeePayouts.toFixed(2)}`, icon: Users, color: "text-sky-600 bg-sky-50 border-sky-200" },
                            {
                              label: "Net Profit / Loss",
                              val: `$${erpMetrics.netProfit.toFixed(2)}`,
                              icon: Coins,
                              color: erpMetrics.netProfit >= 0 
                                ? "text-emerald-700 bg-emerald-100/60 border-emerald-300"
                                : "text-red-700 bg-red-100/60 border-red-300"
                            }
                          ].map((card, idx) => (
                            <div key={idx} className="rounded-xl bg-white border border-slate-200 p-4 flex items-center justify-between shadow-sm">
                              <div>
                                <span className="text-[9px] uppercase font-bold text-slate-400 tracking-wider block">
                                  {card.label}
                                </span>
                                <h4 className="text-md font-black text-slate-800 mt-1 font-mono">
                                  {card.val}
                                </h4>
                              </div>
                              <div className={`p-2 rounded-lg border ${card.color}`}>
                                <card.icon className="w-4 h-4" />
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Detailed Monthly Ledger Sheet */}
                        <div className="rounded-2xl glass-morphic overflow-hidden flex flex-col border border-indigo-200 bg-white/70 shadow-lg shadow-indigo-100/50">
                          <div className="bg-indigo-50 border-b border-indigo-200 py-3.5 px-6 flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <Coins className="w-5 h-5 text-indigo-600" />
                              <div>
                                <h3 className="text-xs font-black uppercase text-indigo-800 tracking-wider">
                                  Cash Flow & Tax Ledger Matrix (Sheet3)
                                </h3>
                                <span className="text-[9px] text-slate-400 uppercase tracking-widest font-bold block">
                                  Status: Reconciled. Calculations auto-adjust with storefront volume.
                                </span>
                              </div>
                            </div>
                            <span className="text-[9px] px-2 py-0.5 rounded bg-indigo-100 text-indigo-700 border border-indigo-200 font-bold uppercase tracking-wider">
                              Ledger: Reconciled
                            </span>
                          </div>

                          <div className="excel-grid overflow-x-auto min-h-[300px]">
                            <table className="w-full text-left border-collapse text-xs font-mono">
                              <thead>
                                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] text-slate-500 select-none">
                                  <th className="py-2 px-3 border-r border-slate-200 font-bold text-center w-8 bg-slate-100"></th>
                                  <th className="py-2 px-4 border-r border-slate-200 font-bold">A: LEDGER CASHFLOW ITEM</th>
                                  <th className="py-2 px-4 border-r border-slate-200 font-bold">B: CATEGORY</th>
                                  <th className="py-2 px-4 border-r border-slate-200 font-bold">C: GROSS VAL</th>
                                  <th className="py-2 px-4 border-r border-slate-200 font-bold">D: GST PORTION (18%)</th>
                                  <th className="py-2 px-4 font-bold">E: NET VALUE</th>
                                </tr>
                              </thead>
                              <tbody>
                                
                                {/* 1. Storefront Gross Revenue */}
                                <tr className="border-b border-slate-200 hover:bg-emerald-50/40 transition-colors">
                                  <td className="py-2.5 px-3 border-r border-slate-200 bg-slate-50 text-slate-400 text-center font-bold">1</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 font-bold text-slate-800">Storefront Product Crate Gross Sales</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-emerald-600 font-bold uppercase text-[10px]">Revenue</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-slate-600 font-mono">${erpMetrics.totalRevenue.toFixed(2)}</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-slate-500 font-mono">${erpMetrics.gstCollected.toFixed(2)}</td>
                                  <td className="py-2.5 px-4 text-emerald-600 font-black font-mono">+${(erpMetrics.totalRevenue - erpMetrics.gstCollected).toFixed(2)}</td>
                                </tr>

                                {/* 2. Employee salaries */}
                                <tr className="border-b border-slate-200 hover:bg-red-50/40 transition-colors">
                                  <td className="py-2.5 px-3 border-r border-slate-200 bg-slate-50 text-slate-400 text-center font-bold">2</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 font-bold text-slate-800">Staff Payroll Expense (Roster sheet)</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-red-600 font-bold uppercase text-[10px]">Expense</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-slate-600 font-mono">${erpMetrics.employeePayouts.toFixed(2)}</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-slate-500 font-mono">$0.00</td>
                                  <td className="py-2.5 px-4 text-red-600 font-bold font-mono">-${erpMetrics.employeePayouts.toFixed(2)}</td>
                                </tr>

                                {/* 3. Filtration utilities */}
                                <tr className="border-b border-slate-200 hover:bg-red-50/40 transition-colors">
                                  <td className="py-2.5 px-3 border-r border-slate-200 bg-slate-50 text-slate-400 text-center font-bold">3</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 font-bold text-slate-800">Water Filtration Source & Utilities</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-red-600 font-bold uppercase text-[10px]">Expense</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-slate-600 font-mono">${erpMetrics.waterFiltrationOverhead.toFixed(2)}</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-slate-500 font-mono">${(erpMetrics.waterFiltrationOverhead * 0.18).toFixed(2)}</td>
                                  <td className="py-2.5 px-4 text-red-600 font-bold font-mono">-${(erpMetrics.waterFiltrationOverhead * 0.82).toFixed(2)}</td>
                                </tr>

                                {/* 4. Crate Materials */}
                                <tr className="border-b border-slate-200 hover:bg-red-50/40 transition-colors">
                                  <td className="py-2.5 px-3 border-r border-slate-200 bg-slate-50 text-slate-400 text-center font-bold">4</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 font-bold text-slate-800">Crate Materials (Peti frames / polymer)</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-red-600 font-bold uppercase text-[10px]">Expense</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-slate-600 font-mono">${erpMetrics.packingMaterialsOverhead.toFixed(2)}</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-slate-500 font-mono">${(erpMetrics.packingMaterialsOverhead * 0.18).toFixed(2)}</td>
                                  <td className="py-2.5 px-4 text-red-600 font-bold font-mono">-${(erpMetrics.packingMaterialsOverhead * 0.82).toFixed(2)}</td>
                                </tr>

                                {/* 5. Fuel logistics */}
                                <tr className="border-b border-slate-200 hover:bg-red-50/40 transition-colors">
                                  <td className="py-2.5 px-3 border-r border-slate-200 bg-slate-50 text-slate-400 text-center font-bold">5</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 font-bold text-slate-800">Logistics Fuel & Truck Dispatch Overhead</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-red-600 font-bold uppercase text-[10px]">Expense</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-slate-600 font-mono">${erpMetrics.fuelOverhead.toFixed(2)}</td>
                                  <td className="py-2.5 px-4 border-r border-slate-200 text-slate-500 font-mono">${(erpMetrics.fuelOverhead * 0.18).toFixed(2)}</td>
                                  <td className="py-2.5 px-4 text-red-600 font-bold font-mono">-${(erpMetrics.fuelOverhead * 0.82).toFixed(2)}</td>
                                </tr>

                                {/* Blank columns */}
                                {[...Array(3)].map((_, i) => (
                                  <tr key={`blank-${i}`} className="border-b border-slate-100 select-none">
                                    <td className="py-2 px-3 border-r border-slate-100 bg-slate-50 text-slate-300 text-center font-bold">
                                      {6 + i}
                                    </td>
                                    <td className="py-2 px-4 border-r border-slate-100"></td>
                                    <td className="py-2 px-4 border-r border-slate-100"></td>
                                    <td className="py-2 px-4 border-r border-slate-100"></td>
                                    <td className="py-2 px-4 border-r border-slate-100"></td>
                                    <td className="py-2 px-4"></td>
                                  </tr>
                                ))}
                              </tbody>
                            </table>
                          </div>
                        </div>
                      </motion.div>
                    )}

                  </AnimatePresence>

                  {/* Sidebar price editing controls visible on Mobile only */}
                  <div className="lg:hidden w-full rounded-2xl glass-morphic p-6 bg-white/70 shadow-lg shadow-sky-100/50 border border-sky-200 flex flex-col gap-4">
                    <form onSubmit={handleUpdatePrice} className="space-y-3">
                      <h4 className="text-xs font-bold uppercase text-slate-800 tracking-wider">
                        Update Catalog Price
                      </h4>
                      <select
                        value={editingProductId}
                        onChange={(e) => setEditingProductId(e.target.value)}
                        className="w-full bg-slate-50 border border-sky-200 rounded-xl py-2 px-3 text-xs text-slate-850 focus:outline-none"
                      >
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>
                            {p.name} (${p.price.toFixed(2)})
                          </option>
                        ))}
                      </select>
                      <div className="relative">
                        <input
                          type="text"
                          value={newProductPrice}
                          onChange={(e) => setNewProductPrice(e.target.value)}
                          className="w-full bg-slate-50 border border-sky-200 rounded-xl py-2 pl-8 pr-3 text-xs font-mono text-slate-800 focus:outline-none"
                        />
                        <DollarSign className="absolute left-2.5 top-2.5 w-3.5 h-3.5 text-sky-500" />
                      </div>
                      <button
                        type="submit"
                        className="w-full py-2 bg-sky-500 hover:bg-sky-600 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-colors cursor-pointer"
                      >
                        Update Price
                      </button>
                    </form>
                  </div>

                  {/* AI insights & Promos - Row below spreadsheets */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    
                    {/* Gemini AI Insights Widget */}
                    <div className="rounded-2xl glass-morphic p-6 bg-white/70 shadow-lg shadow-sky-100/50 border border-amber-200 relative overflow-hidden">
                      <div className="absolute inset-0 bg-radial-gradient from-amber-500/5 to-transparent pointer-events-none" />
                      
                      <div className="flex items-center justify-between mb-4 pb-3 border-b border-sky-100">
                        <div className="flex items-center gap-2">
                          <Sparkles className="w-4 h-4 text-amber-500" />
                          <h4 className="text-xs font-bold uppercase text-amber-600 tracking-wider">
                            Gemini AI ERP Insight
                          </h4>
                        </div>
                        <span className="text-[9px] px-2 py-0.5 rounded bg-amber-550 text-amber-600 border border-amber-200 font-bold uppercase tracking-wider">
                          Ready
                        </span>
                      </div>

                      <div className="min-h-[70px] flex items-center justify-center p-3 rounded-xl bg-amber-50/50 border border-amber-200/50">
                        {isAiLoading ? (
                          <div className="flex flex-col items-center gap-2 py-4">
                            <RefreshCw className="w-6 h-6 text-amber-500 animate-spin" />
                            <span className="text-[10px] text-amber-500 font-mono tracking-widest uppercase">
                              Processing Live Ledgers...
                            </span>
                          </div>
                        ) : (
                          <motion.p
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="text-xs text-amber-800 font-semibold leading-relaxed tracking-wide text-center"
                          >
                            "{aiInsight}"
                          </motion.p>
                        )}
                      </div>

                      <button
                        onClick={handleTriggerForecast}
                        disabled={isAiLoading}
                        className="w-full mt-4 py-2 px-4 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 text-xs text-amber-600 font-bold uppercase tracking-wider cursor-pointer transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        Trigger Gemini Forecast
                      </button>
                    </div>

                    {/* Offers Manager Dashboard */}
                    <div className="rounded-2xl glass-morphic p-6 bg-white/70 shadow-lg shadow-sky-100/50 flex flex-col">
                      <div className="flex items-center justify-between mb-4 pb-3 border-b border-sky-100">
                        <h4 className="text-xs font-bold uppercase text-slate-800 tracking-wider flex items-center gap-1.5">
                          <Percent className="w-4 h-4 text-pink-500" />
                          Promo Codes Engine
                        </h4>
                        <button
                          onClick={() => setShowAddOfferModal(!showAddOfferModal)}
                          className="px-2.5 py-1 rounded-lg bg-pink-50 hover:bg-pink-100 border border-pink-200 text-[10px] font-bold text-pink-600 uppercase tracking-widest transition-all cursor-pointer flex items-center gap-1"
                        >
                          <PlusCircle className="w-3 h-3" />
                          Add Offer
                        </button>
                      </div>

                      {/* Add Offer Expandable Modal */}
                      <AnimatePresence>
                        {showAddOfferModal && (
                          <motion.form
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            onSubmit={handleAddOffer}
                            className="overflow-hidden border border-pink-200 rounded-xl p-3.5 mb-4 space-y-3 bg-slate-50"
                          >
                            <div>
                              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                                Promo Code
                              </label>
                              <input
                                type="text"
                                required
                                placeholder="e.g. FLASH30"
                                value={newOfferCode}
                                onChange={(e) => setNewOfferCode(e.target.value)}
                                className="w-full bg-white border border-pink-200 focus:border-pink-400 rounded-lg py-1.5 px-3 text-xs text-slate-800 placeholder-slate-400 uppercase font-mono tracking-widest focus:outline-none"
                              />
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                              <div>
                                <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                                  Discount (%)
                                </label>
                                <input
                                  type="number"
                                  min="1"
                                  max="99"
                                  value={newOfferDiscount}
                                  onChange={(e) => setNewOfferDiscount(parseInt(e.target.value) || 15)}
                                  className="w-full bg-white border border-pink-200 focus:border-pink-400 rounded-lg py-1.5 px-3 text-xs text-slate-800 font-mono focus:outline-none"
                                />
                              </div>
                              <div className="flex items-end">
                                <button
                                  type="submit"
                                  className="w-full py-1.5 rounded-lg bg-pink-500 hover:bg-pink-600 text-white font-black text-xs uppercase tracking-wider transition-colors cursor-pointer"
                                >
                                  Deploy Code
                                </button>
                              </div>
                            </div>
                            <div>
                              <label className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block mb-1">
                                Description
                              </label>
                              <input
                                type="text"
                                placeholder="Promo description text"
                                value={newOfferDesc}
                                onChange={(e) => setNewOfferDesc(e.target.value)}
                                className="w-full bg-white border border-pink-200 focus:border-pink-400 rounded-lg py-1.5 px-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none"
                              />
                            </div>
                          </motion.form>
                        )}
                      </AnimatePresence>

                      {/* Active Promos List */}
                      <div className="space-y-2">
                        {offers.map((offer) => (
                          <div
                            key={offer.code}
                            className="flex items-center justify-between p-3 rounded-xl bg-slate-50 border border-pink-100 hover:border-pink-200 transition-all group"
                          >
                            <div>
                              <div className="flex items-center gap-1.5">
                                <span className="font-mono text-xs font-black text-pink-600 tracking-widest uppercase">
                                  {offer.code}
                                </span>
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-pink-50 text-pink-600 border border-pink-100 font-bold">
                                  {offer.discount}% OFF
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-500 mt-1">
                                {offer.description}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>

                    </div>

                  </div>

                </div>

              </motion.div>
            )}

          </AnimatePresence>

        </main>

      </div>

      {/* Futuristic scanning screen modal */}
      <AnimatePresence>
        {checkoutStep === "scanning" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-md w-full rounded-2xl glass-morphic border-sky-300/40 p-8 bg-white flex flex-col items-center text-center relative overflow-hidden shadow-2xl"
            >
              <motion.div
                animate={{ top: ["0%", "100%", "0%"] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: "linear" }}
                className="absolute left-0 right-0 h-0.5 bg-sky-400 shadow-[0_0_12px_#0284c7] opacity-40 z-10"
              />

              <div className="w-16 h-16 rounded-full bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-500 mb-6">
                <ShieldCheck className="w-8 h-8 animate-pulse" />
              </div>

              <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider">
                Securing Delivery Route
              </h3>
              <p className="text-xs text-slate-500 max-w-[280px] mt-2 leading-relaxed">
                Establishing Firestore real-time transaction ledger. Verification sequence in progress...
              </p>

              <div className="w-full bg-slate-100 border border-sky-200 h-1.5 rounded-full overflow-hidden mt-6">
                <motion.div
                  initial={{ width: "0%" }}
                  animate={{ width: "100%" }}
                  transition={{ duration: 2.2, ease: "easeInOut" }}
                  className="h-full bg-gradient-to-r from-sky-400 to-blue-500 shadow-[0_0_8px_rgba(14,165,233,0.3)]"
                />
              </div>

              <div className="mt-8 font-mono text-[9px] text-sky-600 uppercase tracking-widest flex items-center gap-1.5 font-bold">
                <Database className="w-3.5 h-3.5 animate-spin" />
                Firebase connection: Pending Write
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Success checkout modal */}
      <AnimatePresence>
        {checkoutStep === "success" && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-md flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="max-w-md w-full rounded-2xl glass-morphic border-emerald-300 p-8 bg-white flex flex-col items-center text-center shadow-2xl"
            >
              <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-500 mb-6">
                <CheckCircle className="w-8 h-8" />
              </div>

              <h3 className="text-lg font-black text-slate-800 uppercase tracking-wider">
                Route Vector Confirmed
              </h3>
              
              <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 my-4 w-full">
                <div className="flex justify-between text-xs text-slate-500 border-b border-slate-200 pb-2 mb-2">
                  <span>DISPATCH CODE</span>
                  <span className="font-mono text-slate-800 font-bold">{latestOrderId}</span>
                </div>
                <p className="text-[10px] text-slate-500">
                  Transaction written to ledger. Toggle role to <span className="text-sky-600 font-bold">Admin Claim</span> and select <span className="font-bold text-sky-600">Orders Ledger</span> or <span className="font-bold text-sky-600">Financials</span> to verify ERP reports.
                </p>
              </div>

              <button
                onClick={() => setCheckoutStep("idle")}
                className="w-full py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs uppercase tracking-wider transition-colors cursor-pointer shadow-md shadow-emerald-100"
              >
                Acknowledge Delivery
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="w-full text-center mt-12 select-none">
        <p className="text-[10px] font-mono text-slate-400 tracking-wider uppercase">
          AQUAFLUX LOGISTICS SECURED LAYER © 2026. ALL METRICS CRYPTOGRAPHICALLY TRUSTED.
        </p>
      </footer>
    </div>
  );
}
