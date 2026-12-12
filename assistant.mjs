/**
 * Google-Assistant-Level Multi-Language StreetConnect Help Agent
 * Inspects live SQLite state, user role, active view/subView, conversation history, and language (en, hi, kn, te, ta, ml).
 * Supports optional Gemini API reasoning (GEMINI_API_KEY) plus a comprehensive built-in page-aware & DB-aware knowledge engine.
 */

const TR = {
  en: {
    roles: { customer: "Customer", vendor: "Vendor", municipality: "Municipality" },
    greet: "Hi! I'm StreetConnect Help. I know every button, filter, form, and live database record on your current screen. Tap any option chip below or ask me anything in your own words!",
    thanks: "You're welcome! Ask anytime if you want help with any option on this page.",
    openNow: "Here is what I found live for you:",
    noOpenMatch: "No matching open stalls/items found right now. Try clearing filters or searching items like chai, dosa, tomato, onion, mango, or jasmine.",
    noComplaints: "No complaints recorded for your account yet. Use Complaints to submit one with facility, urgency, location, and optional photo.",
    yourComplaints: "Your latest complaints:",
    muniBrief: "Municipality live briefing:",
    muniActiveV: "Active vendors",
    muniSusp: "suspended",
    muniOpenC: "Open complaints",
    muniHigh: "high urgency",
    muniHygDue: "Hygiene inspections due/expired",
    muniHighList: "High urgency",
    stallAuditOk: "Your stall profile is 100% optimised! All visibility checks are complete.",
    stallAuditTitle: "Live Help audit for {name} (Visibility {score}/100):",
    pts: "pts",
    auditChecks: [
      "Add a main stall photo in My dashboard.",
      "Write your stall description in My dashboard.",
      "Add at least 3 menu items with descriptions.",
      "Add a photo to at least one menu item.",
      "Open your stall so customers see you as Open.",
      "Request a fresh hygiene inspection from the municipality.",
      "Reply to unanswered customer reviews in Customer visibility."
    ],
    vendorVisibleYes: "Your stall \"{name}\" ({id}) IS live and visible to customers on Discover (Approved & Open).",
    vendorVisibleClosed: "Your stall \"{name}\" ({id}) is Approved, but currently CLOSED. Tap 'Open stall' on My dashboard so customers see you as Open.",
    vendorVisibleSusp: "Your stall \"{name}\" ({id}) is currently Suspended by the municipality and hidden until re-approved.",
    howLoginVend: "To sign in as a Vendor: enter your Vendor ID (e.g. V1002) OR your 10-digit registered mobile number + 4-digit PIN. Use the eye icon to verify your PIN, or switch to Register to create a new stall.",
    howLoginCust: "Customer login requires your 10-digit mobile number and 4-digit PIN (or create a new account under Register). Once signed in, Discover, Water & waste, Complaints, and Complaint status unlock.",
    howLocation: "Location options:\n• Customers (Discover): Tap '🧭 Get directions' on any stall — it asks location access once and opens Google Maps directly from your current location.\n• Manual Google Maps Picker ('🗺️ Choose location manually'): Switch between Google Map, Satellite, and Google Embed views, search ANY place/landmark/pincode worldwide, drag the pin onto your exact spot, OR paste a Google Maps link / Plus Code to capture exact coordinates!",
    qrExplain: "On My dashboard → QR panel:\n• Customers scan the QR code to jump straight to your stall.\n• Download QR SVG: saves a printable vector QR.\n• Copy stall link: copies your direct share URL.\n• Print QR poster: opens a clean print-ready poster for your cart!",
    openToggleExplain: "Open / Close stall (top-left card on My dashboard) immediately updates your live status badge for customers on Discover. Keep it Open during operating hours.",
    menuExplain: "Products & prices (bottom of My dashboard):\n• Fill Item name, Price, description, optional photo, and Veg/Non-veg toggle → click 'Add item'.\n• Each item has 'Mark sold out / Mark available' and 'Remove'.",
    fssaiExplain: "Food vendors need a valid 14-digit FSSAI registration before linking Swiggy or Zomato. Enter and save your 14-digit FSSAI number directly in Delivery apps or Services → Licences (apply at foscos.fssai.gov.in).",
    partnerExplain: "Delivery apps (Swiggy & Zomato Partner Integration):\n• Live orders: Search & filter orders, view customer, delivery address, Google Maps pin, rider, items & notes, try '+ Demo order', Print KOT, and click Accept / Mark ready / Mark delivered / Decline.\n• Connect apps: Step 1 — Open Swiggy/Zomato Partner portal ↗ and save your Partner Restaurant / Outlet ID (expand 'Webhook URL & signing secret' to link a POS). Step 2 — Watch complete YouTube video guides in English or your local language.",
    visibilityExplain: "On Customer visibility:\n• 4 live stat cards (Profile views, QR scans, Total reviews, Average rating).\n• Customer gain (in days): daily statistics & trend bars comparing Search & Directory, QR Scans, and Shared Links across Last 7 / 14 / 30 days.\n• 100-point Visibility Score checklist showing exact missing points.\n• Customer gain & growth tools: publish 'Today's customer offer' (shown live on Discover!), share on WhatsApp, copy customer invite, print QR poster, and verify Google Maps pin.\n• Customer reviews section where you can reply directly.",
    tvcExplain: "On Services → Licences:\n1. Pick your city in the Town Vending Committee dropdown (Bengaluru, Mysuru, Mumbai, Delhi, Chennai, Hyderabad, Pune, Kolkata, Ahmedabad, or Other).\n2. Review the full required documents checklist.\n3. Open the official authority website or Watch video guide in English/your local language.",
    schemeDetails: "Official Schemes & Loans:\n• PM SVANidhi: Rs. 15,000 → Rs. 25,000 → Rs. 50,000 collateral-free working capital + RuPay credit card + up to Rs. 1,600 UPI cashback.\n• PM MUDRA: Shishu up to Rs. 50,000, Kishor Rs. 50k–5L, Tarun Rs. 5L–10L.\n• e-Shram: 12-digit UAN & accident cover.\n• Ayushman Bharat PM-JAY: Rs. 5 lakh/year health cover.",
    allStatusExplain: "On Services → All status:\n• View counters and filter ONLY services you actually applied for or saved: Complaints (full 4-stage progress tracker & notes), Licences (applied licences + saved 14-digit FSSAI), and Loans (submitted loan applications).",
    utilKind: { water: "Water supply", electricity: "Electricity", waste: "Waste pickup" },
    updatedWord: "updated",
    open: "Open",
    closed: "Closed",
    newLabel: "New",
    noticesHead: "Latest municipal notices:",
    noNotices: "No active municipal notices right now.",
    themeLangExplain: "Top Header Controls:\n• Language dropdown: Switches EVERY label, option, toast, and Help answer cleanly across English, Hindi, Kannada, Telugu, Tamil, and Malayalam.\n• Accent palette dropdown: Choose Cobalt, Emerald, Indigo, or Sunset.\n• Light/Dark toggle: Switch day/night mode.\n• Top Role Bar / Hamburger (📱 mobile): Switch between Home, Customer, Vendor, and Municipality anytime.",
    rateExplain: "Rate your experience (Home page bottom): Enter optional name, choose 1★–5★ rating, write your feedback, and click 'Submit review' to publish it live under 'What people say'.",
    discoverSortSearchExplain: "Discover Filters & Sorting:\n• Search bar filters stalls in real time by stall name, area, city, category, or menu item.\n• Sort dropdown orders by Top rated, Highest hygiene, or Lowest avg price.\n• 'Open now' pill hides closed stalls; Category pills filter Food, Vegetables, Fruits, Flowers, Clothing, or Other.",
    complaintFormExplain: "How to file a Complaint:\n1. Select Facility / service (or choose 'Other' to type a custom issue).\n2. Enter Location and Urgency (Low / Medium / High).\n3. Describe the problem and optionally attach a photo → click Submit complaint. Track municipality progress & photos under Complaint status / All status.",
    muniOverviewExplain: "Municipality Overview:\n• Monitor 4 KPI cards (Active vendors, Suspended/Pending, Open complaints, Resolved).\n• Review High urgency complaints.\n• Broadcast a public Notice (Notice / Water / Waste) or Delete existing notices.\n• Update vendor Hygiene scores (1–5, valid for 90 days).",
    muniVendorsExplain: "Municipality → Vendors:\n• Filter All / Approved / Suspended / Pending vendors.\n• Click 'Suspend' to hide a non-compliant stall from Customers immediately, or 'Approve' to restore visibility.",
    muniComplaintsExplain: "Municipality → Complaints & Tracking:\n• Change complaint status dropdown (Submitted → Under review → In progress → Resolved).\n• Post progress notes and optional photo updates visible live to the reporter.\n• Tracking tab visualizes resolution rate %, stages, and facility breakdowns.",
    cst: ["Submitted", "Under review", "In progress", "Resolved"],
    fallback: "I'm StreetConnect Help ({role} · {view}). Tap any option chip below to learn about each control on this page, or ask me a question!"
  },
  hi: {
    roles: { customer: "ग्राहक", vendor: "विक्रेता", municipality: "नगर पालिका" },
    greet: "नमस्ते! मैं StreetConnect सहायता हूँ। मुझे इस पेज के हर बटन, फ़िल्टर और विकल्प की पूरी जानकारी है। नीचे दिए विकल्प चुनें या कोई भी सवाल पूछें!",
    thanks: "आपका स्वागत है! इस पेज के किसी भी विकल्प के बारे में कभी भी पूछें।",
    openNow: "लाइव परिणाम:",
    noOpenMatch: "अभी कोई मेल खाता स्टॉल नहीं मिला। कृपया चाय, डोसा, टमाटर या आम जैसा आइटम खोजें।",
    noComplaints: "अभी कोई शिकायत दर्ज नहीं है। शिकायतें टैब से नई शिकायत दर्ज करें।",
    yourComplaints: "आपकी हालिया शिकायतें:",
    muniBrief: "नगर पालिका लाइव रिपोर्ट:",
    muniActiveV: "सक्रिय विक्रेता",
    muniSusp: "निलंबित",
    muniOpenC: "खुली शिकायतें",
    muniHigh: "उच्च प्राथमिकता",
    muniHygDue: "स्वच्छता निरीक्षण देय/समाप्त",
    muniHighList: "उच्च प्राथमिकता",
    stallAuditOk: "आपकी दुकान की प्रोफ़ाइल 100% तैयार है!",
    stallAuditTitle: "{name} के लिए लाइव ऑडिट (स्कोर {score}/100):",
    pts: "अंक",
    auditChecks: [
      "मेरे डैशबोर्ड में मुख्य दुकान फोटो जोड़ें।",
      "मेरे डैशबोर्ड में अपनी दुकान का विवरण लिखें।",
      "विवरण के साथ कम से कम 3 मेनू आइटम जोड़ें।",
      "कम से कम एक मेनू आइटम पर फोटो जोड़ें।",
      "अपनी दुकान खोलें ताकि ग्राहकों को आप 'खुला' दिखें।",
      "नगर पालिका से नया स्वच्छता निरीक्षण करवाएँ।",
      "ग्राहक दृश्यता में ग्राहकों की समीक्षाओं का उत्तर दें।"
    ],
    vendorVisibleYes: "आपकी दुकान \"{name}\" ({id}) स्वीकृत और खुली है, और खोजें पेज पर ग्राहकों को दिख रही है।",
    vendorVisibleClosed: "आपकी दुकान \"{name}\" ({id}) स्वीकृत है लेकिन अभी बंद है। मेरे डैशबोर्ड पर 'दुकान खोलें' दबाएँ।",
    vendorVisibleSusp: "आपकी दुकान \"{name}\" ({id}) निलंबित है।",
    howLoginVend: "विक्रेता लॉगिन: अपनी विक्रेता आईडी (जैसे V1002) या 10 अंकों का मोबाइल नंबर और 4 अंकों का पिन डालें।",
    howLoginCust: "ग्राहक लॉगिन: अपने 10 अंकों के मोबाइल और 4 अंकों के पिन से लॉग इन करें या नया खाता पंजीकृत करें।",
    howLocation: "लोकेशन विकल्प:\n• ग्राहक: किसी भी स्टॉल पर '🧭 रास्ता देखें' दबाने पर आपकी वर्तमान लोकेशन से Google Maps मार्ग खुलता है।\n• विक्रेता: '📍 मेरा वर्तमान स्थान उपयोग करें' या '🗺️ मैन्युअल रूप से स्थान चुनें' से स्थान सेट करें।",
    qrExplain: "मेरे डैशबोर्ड में QR विकल्प:\n• QR SVG डाउनलोड करें, दुकान का लिंक कॉपी करें, या 'QR पोस्टर प्रिंट करें' से प्रिंट-रेडी पोस्टर निकालें।",
    openToggleExplain: "दुकान खोलें/बंद करें बटन से ग्राहकों को आपकी लाइव स्थिति तुरंत दिखती है।",
    menuExplain: "उत्पाद और कीमतें: आइटम का नाम, कीमत, विवरण, फोटो और शाकाहारी/मांसाहारी चुनकर जोड़ें। आप किसी भी आइटम को 'बिका हुआ' या 'उपलब्ध' कर सकते हैं।",
    fssaiExplain: "खाद्य विक्रेता सेवाएँ → लाइसेंस पेज पर अपना 14 अंकों का FSSAI नंबर सहेज सकते हैं।",
    visibilityExplain: "ग्राहक दृश्यता: व्यू, QR स्कैन, कुल समीक्षाएँ, औसत रेटिंग, दैनिक विज़िट, 100-अंक स्कोर चेकलिस्ट और समीक्षाओं के उत्तर यहाँ प्रबंधित करें।",
    tvcExplain: "सेवाएँ → लाइसेंस: शहर की नगर विक्रय समिति (TVC) चुनें, आवश्यक दस्तावेज़ सूची देखें, आधिकारिक वेबसाइट या स्थानीय भाषा में वीडियो गाइड खोलें।",
    schemeDetails: "सरकारी योजनाएँ व ऋण:\n• PM SVANidhi: रु. 15,000 → 25,000 → 50,000 बिना गारंटी ऋण।\n• PM MUDRA: शिशु (50k), किशोर (50k–5L), तरुण (5L–10L)।\n• e-Shram व आयुष्मान भारत PM-JAY लाभ भी उपलब्ध हैं।",
    allStatusExplain: "सेवाएँ → सभी स्थिति: यहाँ एक साथ शिकायतें, लाइसेंस (TVC व FSSAI), ऋण (PM SVANidhi/MUDRA) और सभी 6 सरकारी योजनाओं की स्थिति देख सकते हैं।",
    utilKind: { water: "पानी की आपूर्ति", electricity: "बिजली", waste: "कचरा संग्रहण" },
    updatedWord: "अपडेट",
    open: "खुला",
    closed: "बंद",
    newLabel: "नया",
    noticesHead: "ताज़ा नगर पालिका सूचनाएँ:",
    noNotices: "अभी कोई सक्रिय सूचना नहीं है।",
    themeLangExplain: "ऊपरी हेडर से 6 भाषाएँ, 4 थीम रंग (Cobalt, Emerald, Indigo, Sunset), लाइट/डार्क मोड और भूमिका (ग्राहक/विक्रेता/नगर पालिका) बदलें।",
    rateExplain: "होम पेज के नीचे अपना अनुभव रेट करें और समीक्षा सबमिट करें।",
    discoverSortSearchExplain: "खोजें पेज: नाम/क्षेत्र/वस्तु से खोजें, रेटिंग/स्वच्छता/कीमत से क्रमबद्ध करें, 'अभी खुले' और श्रेणी फ़िल्टर लगाएँ।",
    complaintFormExplain: "शिकायत दर्ज करना: सुविधा चुनें ('अन्य' पर कस्टम विषय लिखें), स्थान, प्राथमिकता व फोटो जोड़कर सबमिट करें।",
    muniOverviewExplain: "नगर पालिका सारांश: सक्रिय/निलंबित विक्रेता, उच्च प्राथमिकता शिकायतें, सूचना प्रसारण और 1–5 स्वच्छता स्कोर अपडेट करें।",
    muniVendorsExplain: "विक्रेता पृष्ठ: विक्रेताओं को 'स्वीकृत करें' या 'निलंबित करें' बटन से प्रबंधित करें।",
    muniComplaintsExplain: "शिकायत पृष्ठ: स्थिति बदलें और फोटो सहित प्रगति अपडेट जोड़ें।",
    cst: ["जमा हुआ", "समीक्षाधीन", "प्रगति पर", "हल हुआ"],
    fallback: "मैं StreetConnect सहायता हूँ ({role} · {view})। इस पेज के हर विकल्प की जानकारी के लिए नीचे दिए बटन दबाएँ!"
  },
  kn: {
    roles: { customer: "ಗ್ರಾಹಕ", vendor: "ವ್ಯಾಪಾರಿ", municipality: "ನಗರಪಾಲಿಕೆ" },
    greet: "ನಮಸ್ಕಾರ! ನಾನು StreetConnect ಸಹಾಯ. ಈ ಪುಟದ ಪ್ರತಿಯೊಂದು ಬಟನ್, ಫಿಲ್ಟರ್ ಮತ್ತು ಆಯ್ಕೆಯ ಸಂಪೂರ್ಣ ಮಾಹಿತಿ ನನ್ನಲ್ಲಿದೆ. ಕೆಳಗಿನ ಆಯ್ಕೆಗಳನ್ನು ಒತ್ತಿ ಅಥವಾ ನಿಮ್ಮ ಪ್ರಶ್ನೆ ಕೇಳಿ!",
    thanks: "ಧನ್ಯವಾದಗಳು! ಈ ಪುಟದ ಯಾವುದೇ ಆಯ್ಕೆಯ ಬಗ್ಗೆ ಯಾವಾಗ ಬೇಕಾದರೂ ಕೇಳಿ.",
    openNow: "ನಿಮಗಾಗಿ ಸಿಕ್ಕಿದ ಮಾಹಿತಿ:",
    noOpenMatch: "ಯಾವುದೇ ಅಂಗಡಿಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ಚಾಯ್, ದೋಸೆ, ಟೊಮೆಟೊ ಅಥವಾ ಮಾವು ಎಂದು ಹುಡುಕಿ.",
    noComplaints: "ಯಾವುದೇ ದೂರುಗಳು ದಾಖಲಾಗಿಲ್ಲ.",
    yourComplaints: "ನಿಮ್ಮ ಇತ್ತೀಚಿನ ದೂರುಗಳು:",
    muniBrief: "ನಗರಪಾಲಿಕೆ ಲೈವ್ ವರದಿ:",
    muniActiveV: "ಸಕ್ರಿಯ ವ್ಯಾಪಾರಿಗಳು",
    muniSusp: "ಅಮಾನತು",
    muniOpenC: "ತೆರೆದ ದೂರುಗಳು",
    muniHigh: "ತುರ್ತು",
    muniHygDue: "ಸ್ವಚ್ಛತಾ ಪರಿಶೀಲನೆ ಬಾಕಿ/ಮುಗಿದಿದೆ",
    muniHighList: "ಅತಿ ತುರ್ತು",
    stallAuditOk: "ನಿಮ್ಮ ಅಂಗಡಿ ಪ್ರೊಫೈಲ್ 100% ಸಿದ್ಧವಾಗಿದೆ!",
    stallAuditTitle: "{name} ಗಾಗಿ ಲೈವ್ ಪರಿಶೀಲನೆ (ಸ್ಕೋರ್ {score}/100):",
    pts: "ಅಂಕಗಳು",
    auditChecks: [
      "ನನ್ನ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಮುಖ್ಯ ಅಂಗಡಿ ಫೋಟೋ ಸೇರಿಸಿ.",
      "ನನ್ನ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ ಅಂಗಡಿಯ ವಿವರಣೆ ಬರೆಯಿರಿ.",
      "ವಿವರಣೆಯೊಂದಿಗೆ ಕನಿಷ್ಠ 3 ಮೆನು ಐಟಂಗಳನ್ನು ಸೇರಿಸಿ.",
      "ಕನಿಷ್ಠ ಒಂದು ಮೆನು ಐಟಂಗೆ ಫೋಟೋ ಸೇರಿಸಿ.",
      "ಗ್ರಾಹಕರಿಗೆ ತೆರೆದಿದೆ ಎಂದು ಕಾಣಲು ನಿಮ್ಮ ಅಂಗಡಿ ತೆರೆಯಿರಿ.",
      "ನಗರಪಾಲಿಕೆಯಿಂದ ಹೊಸ ಸ್ವಚ್ಛತಾ ಪರಿಶೀಲನೆ ಪಡೆಯಿರಿ.",
      "ಗ್ರಾಹಕರ ಗೋಚರತೆಯಲ್ಲಿ ವಿಮರ್ಶೆಗಳಿಗೆ ಉತ್ತರಿಸಿ."
    ],
    vendorVisibleYes: "ನಿಮ್ಮ ಅಂಗಡಿ \"{name}\" ({id}) ಅನುಮೋದಿತವಾಗಿದ್ದು ತೆರೆದಿದೆ ಮತ್ತು ಗ್ರಾಹಕರಿಗೆ ಕಾಣುತ್ತಿದೆ.",
    vendorVisibleClosed: "ನಿಮ್ಮ ಅಂಗಡಿ \"{name}\" ({id}) ಅನುಮೋದಿತವಾಗಿದೆ ಆದರೆ ಮುಚ್ಚಿದೆ. ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ನಲ್ಲಿ 'ಅಂಗಡಿ ತೆರೆಯಿರಿ' ಒತ್ತಿರಿ.",
    vendorVisibleSusp: "ನಿಮ್ಮ ಅಂಗಡಿ \"{name}\" ({id}) ಅಮಾನತುಗೊಂಡಿದೆ.",
    howLoginVend: "ವ್ಯಾಪಾರಿ ಲಾಗಿನ್: ವ್ಯಾಪಾರಿ ಐಡಿ ಅಥವಾ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು 4 ಅಂಕಿಯ ಪಿನ್ ನಮೂದಿಸಿ.",
    howLoginCust: "ಗ್ರಾಹಕ ಲಾಗಿನ್: 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಮತ್ತು ಪಿನ್ ನೀಡಿ ಲಾಗಿನ್ ಆಗಿ ಅಥವಾ ಹೊಸ ಖಾತೆ ರಚಿಸಿ.",
    howLocation: "ಸ್ಥಳ ಆಯ್ಕೆಗಳು:\n• ಗ್ರಾಹಕರು: '🧭 ದಾರಿ ತೋರಿಸಿ' ಒತ್ತಿದರೆ ನಿಮ್ಮ ಪ್ರಸ್ತುತ ಸ್ಥಳದಿಂದ Google Maps ತೆರೆಯುತ್ತದೆ.\n• ವ್ಯಾಪಾರಿಗಳು: '📍 ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಬಳಸಿ' ಅಥವಾ '🗺️ ಸ್ಥಳವನ್ನು ಕೈಯಾರೆ ಆಯ್ಕೆಮಾಡಿ' ಬಳಸಿ.",
    qrExplain: "QR ಆಯ್ಕೆಗಳು: QR SVG ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ, ಅಂಗಡಿ ಲಿಂಕ್ ನಕಲಿಸಿ, ಅಥವಾ 'QR ಪೋಸ್ಟರ್ ಪ್ರಿಂಟ್ ಮಾಡಿ' ಬಳಸಿ.",
    openToggleExplain: "'ಅಂಗಡಿ ತೆರೆಯಿರಿ / ಮುಚ್ಚಿ' ಬಟನ್ ಗ್ರಾಹಕರಿಗೆ ನಿಮ್ಮ ಲೈವ್ ಸ್ಥಿತಿಯನ್ನು ತಕ್ಷಣ ತೋರಿಸುತ್ತದೆ.",
    menuExplain: "ಉತ್ಪನ್ನಗಳು: ಐಟಂ ಹೆಸರು, ಬೆಲೆ, ವಿವರಣೆ, ಫೋಟೋ, ಸಸ್ಯಾಹಾರಿ/ಮಾಂಸಾಹಾರಿ ಸೇರಿಸಿ. ಖಾಲಿಯಾದರೆ ಗುರುತಿಸಿ.",
    fssaiExplain: "ಆಹಾರ ವ್ಯಾಪಾರಿಗಳು 14 ಅಂಕಿಯ FSSAI ಸಂಖ್ಯೆಯನ್ನು ಸೇವೆಗಳು → ಪರವಾನಗಿಗಳು ಪುಟದಲ್ಲಿ ಉಳಿಸಬಹುದು.",
    visibilityExplain: "ಪ್ರೊಫೈಲ್ ವೀಕ್ಷಣೆಗಳು, QR ಸ್ಕ್ಯಾನ್, ದೈನಂದಿನ ಭೇಟಿಗಳು, 100-ಅಂಕ ಸ್ಕೋರ್ ಪಟ್ಟಿ ಮತ್ತು ಗ್ರಾಹಕರ ವಿಮರ್ಶೆಗಳಿಗೆ ಉತ್ತರಗಳನ್ನು ಇಲ್ಲಿ ನೋಡಿ.",
    tvcExplain: "ನಗರದ TVC ಆಯ್ಕೆಮಾಡಿ, ಅಗತ್ಯ ದಾಖಲೆಗಳ ಪಟ್ಟಿ, ಅಧಿಕೃತ ಸೈಟ್ ಮತ್ತು ಕನ್ನಡ ವೀಡಿಯೊ ಮಾರ್ಗದರ್ಶಿ ನೋಡಿ.",
    schemeDetails: "ಸರ್ಕಾರಿ ಯೋಜನೆಗಳು: PM SVANidhi (ರೂ. 15,000 / 25,000 / 50,000), PM MUDRA, e-Shram ಮತ್ತು Ayushman Bharat ವಿವರಗಳು.",
    allStatusExplain: "ಎಲ್ಲಾ ಸ್ಥಿತಿ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ದೂರುಗಳು, ಪರವಾನಗಿಗಳು, ಸಾಲಗಳು ಮತ್ತು ಎಲ್ಲಾ 6 ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಸ್ಥಿತಿಯನ್ನು ಒಂದೇ ಕಡೆ ನೋಡಿ.",
    utilKind: { water: "ನೀರು ಸರಬರಾಜು", electricity: "ವಿದ್ಯುತ್", waste: "ಕಸ ಸಂಗ್ರಹ" },
    updatedWord: "ನವೀಕರಿಸಲಾಗಿದೆ",
    open: "ತೆರೆದಿದೆ",
    closed: "ಮುಚ್ಚಿದೆ",
    newLabel: "ಹೊಸದು",
    noticesHead: "ನಗರಪಾಲಿಕೆ ಸೂಚನೆಗಳು:",
    noNotices: "ಸದ್ಯಕ್ಕೆ ಸೂಚನೆಗಳಿಲ್ಲ.",
    themeLangExplain: "ಮೇಲಿನ ಬಾರ್‌ನಿಂದ 6 ಭಾಷೆಗಳು, 4 ಥೀಮ್ ಬಣ್ಣಗಳು, ತಿಳಿ/ಗಾಢ ಮೋಡ್ ಮತ್ತು ಪಾತ್ರವನ್ನು ಬದಲಿಸಿ.",
    rateExplain: "ಮುಖಪುಟದ ಕೆಳಗೆ ನಿಮ್ಮ ಅನುಭವಕ್ಕೆ ರೇಟಿಂಗ್ ಮತ್ತು ವಿಮರ್ಶೆ ಸಲ್ಲಿಸಿ.",
    discoverSortSearchExplain: "ಹೆಸರು/ಪ್ರದೇಶ/ಉತ್ಪನ್ನದಿಂದ ಹುಡುಕಿ, ರೇಟಿಂಗ್/ಸ್ವಚ್ಛತೆ/ಬೆಲೆ ಪ್ರಕಾರ ವಿಂಗಡಿಸಿ ಮತ್ತು 'ಈಗ ತೆರೆದಿದೆ' ಫಿಲ್ಟರ್ ಬಳಸಿ.",
    complaintFormExplain: "ಸೌಲಭ್ಯ, ಸ್ಥಳ, ತುರ್ತು ಮತ್ತು ಫೋಟೋ ಸೇರಿಸಿ ದೂರು ಸಲ್ಲಿಸಿ; ದೂರಿನ ಸ್ಥಿತಿಯಲ್ಲಿ ಪ್ರಗತಿ ನೋಡಿ.",
    muniOverviewExplain: "ಸಕ್ರಿಯ ವ್ಯಾಪಾರಿಗಳು, ತುರ್ತು ದೂರುಗಳು, ಸೂಚನೆ ಪ್ರಕಟಣೆ ಮತ್ತು 1–5 ಸ್ವಚ್ಛತಾ ಅಂಕ ನವೀಕರಿಸಿ.",
    muniVendorsExplain: "ವ್ಯಾಪಾರಿಗಳನ್ನು ಅನುಮೋದಿಸಿ ಅಥವಾ ಅಮಾನತುಗೊಳಿಸಿ.",
    muniComplaintsExplain: "ದೂರಿನ ಸ್ಥಿತಿ ನವೀಕರಿಸಿ ಮತ್ತು ಪ್ರಗತಿ ಟಿಪ್ಪಣಿ/ಫೋಟೋ ಸೇರಿಸಿ.",
    cst: ["ಸಲ್ಲಿಸಲಾಗಿದೆ", "ಪರಿಶೀಲನೆಯಲ್ಲಿ", "ಪ್ರಗತಿಯಲ್ಲಿದೆ", "ಪರಿಹರಿಸಲಾಗಿದೆ"],
    fallback: "ನಾನು StreetConnect ಸಹಾಯ ({role} · {view}). ಈ ಪುಟದ ಪ್ರತಿಯೊಂದು ಆಯ್ಕೆಗಾಗಿ ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿ!"
  },
  te: {
    roles: { customer: "కస్టమర్", vendor: "వ్యాపారి", municipality: "మున్సిపాలిటీ" },
    greet: "నమస్కారం! నేను StreetConnect సహాయం. ఈ పేజీలోని ప్రతి బటన్, ఫిల్టర్ మరియు ఎంపిక గురించి పూర్తి సమాచారం నా దగ్గర ఉంది. క్రింది చిప్స్ నొక్కండి లేదా ఏదైనా అడగండి!",
    thanks: "ధన్యవాదాలు! ఈ పేజీలోని ఏ ఎంపిక గురించి అయినా ఎప్పుడైనా అడగండి.",
    openNow: "లైవ్ ఫలితాలు:",
    noOpenMatch: "సరిపోయే స్టాళ్లు లేవు. చాయ్, దోస, టమోటా లేదా మామిడి అని వెతకండి.",
    noComplaints: "మీ ఖాతాలో ఫిర్యాదులు నమోదు కాలేదు.",
    yourComplaints: "మీ ఇటీవలి ఫిర్యాదులు:",
    muniBrief: "మున్సిపాలిటీ లైవ్ నివేదిక:",
    muniActiveV: "యాక్టివ్ వ్యాపారులు",
    muniSusp: "సస్పెండ్",
    muniOpenC: "తెరిచిన ఫిర్యాదులు",
    muniHigh: "అత్యవసరం",
    muniHygDue: "పరిశుభ్రత తనిఖీలు బాకీ/ముగిసినవి",
    muniHighList: "అత్యవసర ఫిర్యాదులు",
    stallAuditOk: "మీ స్టాల్ ప్రొఫైల్ 100% సిద్ధంగా ఉంది!",
    stallAuditTitle: "{name} కోసం లైవ్ ఆడిట్ (స్కోర్ {score}/100):",
    pts: "పాయింట్లు",
    auditChecks: [
      "నా డ్యాష్‌బోర్డ్‌లో ప్రధాన స్టాల్ ఫోటోను జోడించండి.",
      "నా డ్యాష్‌బోర్డ్‌లో మీ స్టాల్ వివరణను వ్రాయండి.",
      "వివరణతో కనీసం 3 మెనూ ఐటమ్స్ జోడించండి.",
      "కనీసం ఒక మెనూ ఐటమ్‌కు ఫోటో జోడించండి.",
      "కస్టమర్లకు కనిపించడానికి మీ స్టాల్‌ను తెరవండి.",
      "మున్సిపాలిటీ నుండి కొత్త పరిశుభ్రత తనిఖీ పొందండి.",
      "కస్టమర్ దృశ్యమానతలో సమీక్షలకు ప్రత్యుత్తరం ఇవ్వండి."
    ],
    vendorVisibleYes: "మీ స్టాల్ \"{name}\" ({id}) ఆమోదించబడింది మరియు కస్టమర్లకు కనిపిస్తోంది.",
    vendorVisibleClosed: "మీ స్టాల్ \"{name}\" ({id}) ఆమోదించబడింది కానీ మూసి ఉంది. డ్యాష్‌బోర్డ్‌లో 'స్టాల్ తెరవండి' నొక్కండి.",
    vendorVisibleSusp: "మీ స్టాల్ \"{name}\" ({id}) సస్పెండ్ చేయబడింది.",
    howLoginVend: "వ్యాపారి లాగిన్: వ్యాపారి ఐడి లేదా 10 అంకెల మొబైల్ నంబర్ మరియు 4 అంకెల పిన్ నమోదు చేయండి.",
    howLoginCust: "కస్టమర్ లాగిన్: మొబైల్ నంబర్ మరియు పిన్‌తో లాగిన్ అవ్వండి లేదా కొత్త ఖాతా నమోదు చేయండి.",
    howLocation: "స్థాన ఎంపికలు: కస్టమర్లు '🧭 దారి చూపండి' ద్వారా Google Maps తెరవగలరు. వ్యాపారులు GPS లేదా '🗺️ మాన్యువల్‌గా స్థానం ఎంచుకోండి' ఉపయోగించవచ్చు.",
    qrExplain: "QR SVG డౌన్‌లోడ్ చేయండి, స్టాల్ లింక్ కాపీ చేయండి లేదా QR పోస్టర్ ప్రింట్ చేయండి.",
    openToggleExplain: "'స్టాల్ తెరవండి / మూయండి' బటన్ కస్టమర్లకు తక్షణమే చూపిస్తుంది.",
    menuExplain: "మెనూ ఐటమ్ పేరు, ధర, వివరణ, ఫోటో, శాకాహారం/మాంసాహారం జోడించండి మరియు లభ్యత మార్చండి.",
    fssaiExplain: "ఆహార వ్యాపారులు సేవలు → లైసెన్సులు పేజీలో 14 అంకెల FSSAI నంబర్ సేవ్ చేయవచ్చు.",
    visibilityExplain: "వీక్షణలు, QR స్కాన్లు, 100-పాయింట్ల స్కోరు మరియు సమీక్షల ప్రత్యుత్తరాలు చూడండి.",
    tvcExplain: "నగర TVC ఎంచుకోండి, అవసరమైన పత్రాలు, అధికారిక సైట్ మరియు తెలుగు వీడియో గైడ్ చూడండి.",
    schemeDetails: "ప్రభుత్వ పథకాలు: PM SVANidhi (రూ. 15,000 / 25,000 / 50,000), PM MUDRA, e-Shram మరియు Ayushman Bharat.",
    allStatusExplain: "అన్ని స్థితిగతుల ట్యాబ్‌లో ఫిర్యాదులు, లైసెన్సులు, రుణాలు మరియు పథకాల స్థితి చూడండి.",
    utilKind: { water: "నీటి సరఫరా", electricity: "విద్యుత్", waste: "చెత్త సేకరణ" },
    updatedWord: "నవీకరించబడింది",
    open: "తెరిచి ఉంది",
    closed: "మూసివేయబడింది",
    newLabel: "కొత్తది",
    noticesHead: "తాజా మున్సిపల్ నోటీసులు:",
    noNotices: "ప్రస్తుతం సక్రియ నోటీసులు లేవు.",
    themeLangExplain: "పై బార్ నుండి 6 భాషలు, 4 థీమ్ రంగులు, లైట్/డార్క్ మరియు పాత్రను మార్చండి.",
    rateExplain: "హోమ్ పేజీ క్రింద మీ సమీక్షను సమర్పించండి.",
    discoverSortSearchExplain: "పేరు/ప్రాంతం/వస్తువుతో వెతకండి, రేటింగ్/పరిశుభ్రత/ధర ప్రకారం క్రమబద్ధీకరించండి.",
    complaintFormExplain: "సౌకర్యం, స్థానం, అత్యవసర స్థాయి మరియు ఫోటోతో ఫిర్యాదు సమర్పించండి.",
    muniOverviewExplain: "యాక్టివ్ వ్యాపారులు, అత్యవసర ఫిర్యాదులు, నోటీసులు మరియు పరిశుభ్రత స్కోర్లు నిర్వహించండి.",
    muniVendorsExplain: "వ్యాపారులను ఆమోదించండి లేదా సస్పెండ్ చేయండి.",
    muniComplaintsExplain: "ఫిర్యాదు స్థితి నవీకరించి పురోగతి జోడించండి.",
    cst: ["సమర్పించబడింది", "పరిశీలనలో ఉంది", "పురోగతిలో ఉంది", "పరిష్కరించబడింది"],
    fallback: "నేను StreetConnect సహాయం ({role} · {view}). ఈ పేజీలోని ప్రతి ఎంపిక కోసం క్రింది బటన్లను నొక్కండి!"
  },
  ta: {
    roles: { customer: "வாடிக்கையாளர்", vendor: "வியாபாரி", municipality: "நகராட்சி" },
    greet: "வணக்கம்! நான் StreetConnect உதவி. இந்தப் பக்கத்தில் உள்ள ஒவ்வொரு பொத்தான், வடிகட்டி மற்றும் விருப்பத்தைப் பற்றிய முழுத் தகவலும் என்னிடம் உள்ளது. கீழே உள்ள விருப்பங்களைத் தட்டவும் அல்லது கேளுங்கள்!",
    thanks: "நன்றி! இந்தப் பக்கத்தின் எந்த விருப்பத்தைப் பற்றியும் எப்போது வேண்டுமானாலும் கேளுங்கள்.",
    openNow: "நேரலை முடிவுகள்:",
    noOpenMatch: "பொருந்தும் கடைகள் இல்லை. சாய், தோசை, தக்காளி, மாம்பழம் எனத் தேடுங்கள்.",
    noComplaints: "உங்கள் கணக்கில் புகார்கள் இல்லை.",
    yourComplaints: "உங்கள் சமீபத்திய புகார்கள்:",
    muniBrief: "நகராட்சி நேரலை அறிக்கை:",
    muniActiveV: "செயலில் உள்ள வியாபாரிகள்",
    muniSusp: "இடைநீக்கம்",
    muniOpenC: "திறந்த புகார்கள்",
    muniHigh: "அதிக அவசரம்",
    muniHygDue: "சுகாதார ஆய்வு நிலுவை/காலாவதி",
    muniHighList: "அதிக அவசரம்",
    stallAuditOk: "உங்கள் கடை சுயவிவரம் 100% தயாராக உள்ளது!",
    stallAuditTitle: "{name} க்கான நேரலை தணிக்கை (மதிப்பெண் {score}/100):",
    pts: "புள்ளிகள்",
    auditChecks: [
      "என் முகப்புப் பலகையில் முதன்மை கடைப் படத்தைச் சேர்க்கவும்.",
      "என் முகப்புப் பலகையில் கடை விளக்கத்தை எழுதுங்கள்.",
      "விளக்கத்துடன் குறைந்தது 3 மெனு பொருட்களைச் சேர்க்கவும்.",
      "குறைந்தது ஒரு மெனு பொருளில் படத்தைச் சேர்க்கவும்.",
      "வாடிக்கையாளர்கள் பார்க்க கடையைத் திறந்து வைக்கவும்.",
      "நகராட்சியிடம் புதிய சுகாதார ஆய்வுக்குக் கோரவும்.",
      "வாடிக்கையாளர் பார்வையில் மதிப்புரைகளுக்குப் பதிலளிக்கவும்."
    ],
    vendorVisibleYes: "உங்கள் கடை \"{name}\" ({id}) அங்கீகரிக்கப்பட்டு திறந்துள்ளது, வாடிக்கையாளர்களுக்குத் தெரிகிறது.",
    vendorVisibleClosed: "உங்கள் கடை \"{name}\" ({id}) அங்கீகரிக்கப்பட்டது ஆனால் மூடப்பட்டுள்ளது. 'கடையைத் திற' என்பதை அழுத்தவும்.",
    vendorVisibleSusp: "உங்கள் கடை \"{name}\" ({id}) இடைநீக்கம் செய்யப்பட்டுள்ளது.",
    howLoginVend: "வியாபாரி உள்நுழைவு: வியாபாரி எண் அல்லது 10 இலக்க கைபேசி எண் மற்றும் 4 இலக்க பின் உள்ளிடவும்.",
    howLoginCust: "வாடிக்கையாளர் உள்நுழைவு: கைபேசி மற்றும் பின் மூலம் உள்நுழையவும் அல்லது பதிவு செய்யவும்.",
    howLocation: "இட விருப்பங்கள்: வாடிக்கையாளர்கள் '🧭 வழி காட்டு' மூலம் Google Maps திறக்கலாம். வியாபாரிகள் GPS அல்லது '🗺️ கைமுறையாக இடத்தைத் தேர்ந்தெடு' பயன்படுத்தலாம்.",
    qrExplain: "QR SVG பதிவிறக்கவும், கடை இணைப்பை நகலெடுக்கவும் அல்லது QR போஸ்டரை அச்சிடவும்.",
    openToggleExplain: "'கடையைத் திற / மூடு' பொத்தான் நேரலை நிலையை உடனே மாற்றும்.",
    menuExplain: "பொருளின் பெயர், விலை, விளக்கம், படம், சைவம்/அசைவம் சேர்க்கவும் மற்றும் இருப்பை மாற்றவும்.",
    fssaiExplain: "உணவு வியாபாரிகள் சேவைகள் → உரிமங்கள் பக்கத்தில் 14 இலக்க FSSAI எண்ணைச் சேமிக்கலாம்.",
    visibilityExplain: "பார்வைகள், QR ஸ்கேன்கள், 100-புள்ளி மதிப்பெண் மற்றும் மதிப்புரை பதில்களைப் பார்க்கவும்.",
    tvcExplain: "நகர TVC தேர்ந்தெடுக்கவும், தேவையான ஆவணங்கள், அதிகாரப்பூர்வ தளம் மற்றும் தமிழ் வீடியோ வழிகாட்டி பார்க்கவும்.",
    schemeDetails: "அரசு திட்டங்கள்: PM SVANidhi (ரூ. 15,000 / 25,000 / 50,000), PM MUDRA, e-Shram மற்றும் Ayushman Bharat.",
    allStatusExplain: "அனைத்து நிலைகள் தாவலில் புகார்கள், உரிமங்கள், கடன்கள் மற்றும் திட்டங்களின் நிலைகளைப் பார்க்கவும்.",
    utilKind: { water: "தண்ணீர் விநியோகம்", electricity: "மின்சாரம்", waste: "கழிவு சேகரிப்பு" },
    updatedWord: "புதுப்பிக்கப்பட்டது",
    open: "திறந்துள்ளது",
    closed: "மூடப்பட்டது",
    newLabel: "புதியது",
    noticesHead: "சமீபத்திய நகராட்சி அறிவிப்புகள்:",
    noNotices: "தற்போது அறிவிப்புகள் இல்லை.",
    themeLangExplain: "மேலே உள்ள பட்டியில் 6 மொழிகள், 4 தீம் நிறங்கள், வெளிச்சம்/இருள் மற்றும் பாத்திரத்தை மாற்றலாம்.",
    rateExplain: "முகப்புப் பக்கத்தின் கீழே உங்கள் மதிப்புரையைச் சமர்ப்பிக்கவும்.",
    discoverSortSearchExplain: "பெயர்/பகுதி/பொருள் மூலம் தேடி மதிப்பீடு/சுகாதாரம்/விலை வாரியாக வரிசைப்படுத்தவும்.",
    complaintFormExplain: "வசதி, இடம், அவசரம் மற்றும் புகைப்படத்துடன் புகார் சமர்ப்பிக்கவும்.",
    muniOverviewExplain: "செயலில் உள்ள வியாபாரிகள், அவசர புகார்கள், அறிவிப்புகள் மற்றும் சுகாதார மதிப்பெண்களை நிர்வகிக்கவும்.",
    muniVendorsExplain: "வியாபாரிகளை அங்கீகரிக்கவும் அல்லது இடைநீக்கவும்.",
    muniComplaintsExplain: "புகார் நிலையைப் புதுப்பித்து முன்னேற்றத்தைச் சேர்க்கவும்.",
    cst: ["சமர்ப்பிக்கப்பட்டது", "பரிசீலனையில்", "செயல்பாட்டில்", "தீர்க்கப்பட்டது"],
    fallback: "நான் StreetConnect உதவி ({role} · {view}). இந்தப் பக்கத்தின் ஒவ்வொரு விருப்பத்தையும் அறிய கீழே தட்டவும்!"
  },
  ml: {
    roles: { customer: "ഉപഭോക്താവ്", vendor: "വ്യാപാരി", municipality: "നഗരസഭ" },
    greet: "നമസ്കാരം! ഞാൻ StreetConnect സഹായമാണ്. ഈ പേജിലെ എല്ലാ ബട്ടണുകളെയും ഫിൽട്ടറുകളെയും കുറിച്ചുള്ള പൂർണ്ണ വിവരങ്ങൾ എനിക്കറിയാം. താഴെയുള്ള ഓപ്ഷനുകൾ തിരഞ്ഞെടുക്കുകയോ ചോദ്യം ചോദിക്കുകയോ ചെയ്യുക!",
    thanks: "സ്വാഗതം! ഈ പേജിലെ ഏത് ഓപ്ഷനെക്കുറിച്ചും എപ്പോൾ വേണമെങ്കിലും ചോദിക്കാം.",
    openNow: "തത്സമയ ഫലങ്ങൾ:",
    noOpenMatch: "അനുയോജ്യമായ കടകൾ കണ്ടെത്തിയില്ല. ചായ, ദോശ, തക്കാളി, മാങ്ങ എന്നിവ തിരയുക.",
    noComplaints: "നിങ്ങളുടെ അക്കൗണ്ടിൽ പരാതികളൊന്നുമില്ല.",
    yourComplaints: "നിങ്ങളുടെ അടുത്തകാലത്തെ പരാതികൾ:",
    muniBrief: "നഗരസഭ ലൈവ് റിപ്പോർട്ട്:",
    muniActiveV: "സജീവ വ്യാപാരികൾ",
    muniSusp: "സസ്പെൻഡ്",
    muniOpenC: "തുറന്ന പരാതികൾ",
    muniHigh: "അടിയന്തരം",
    muniHygDue: "ശുചിത്വ പരിശോധന ബാക്കി/കാലഹരണപ്പെട്ടത്",
    muniHighList: "അടിയന്തരം",
    stallAuditOk: "നിങ്ങളുടെ കടയുടെ പ്രൊഫൈൽ 100% പൂർണ്ണമാണ്!",
    stallAuditTitle: "{name} എന്നതിനുള്ള ലൈവ് ഓഡിറ്റ് (സ്കോർ {score}/100):",
    pts: "പോയിന്റ്",
    auditChecks: [
      "എന്റെ ഡാഷ്ബോർഡിൽ പ്രധാന കട ഫോട്ടോ ചേർക്കുക.",
      "എന്റെ ഡാഷ്ബോർഡിൽ കടയെക്കുറിച്ചുള്ള വിവരണം എഴുതുക.",
      "വിവരണത്തോടെ കുറഞ്ഞത് 3 മെനു ഇനങ്ങൾ ചേർക്കുക.",
      "കുറഞ്ഞത് ഒരു മെനു ഇനത്തിനെങ്കിലും ഫോട്ടോ ചേർക്കുക.",
      "ഉപഭോക്താക്കൾക്ക് കാണാൻ കട തുറന്നിടുക.",
      "നഗരസഭയിൽ നിന്ന് പുതിയ ശുചിത്വ പരിശോധന നേടുക.",
      "ഉപഭോക്തൃ ദൃശ്യതയിൽ അവലോകനങ്ങൾക്ക് മറുപടി നൽകുക."
    ],
    vendorVisibleYes: "നിങ്ങളുടെ കട \"{name}\" ({id}) അംഗീകൃതവും തുറന്നതുമാണ്, ഉപഭോക്താക്കൾക്ക് കാണാം.",
    vendorVisibleClosed: "നിങ്ങളുടെ കട \"{name}\" ({id}) അംഗീകൃതമാണ് പക്ഷേ അടച്ചിരിക്കുകയാണ്. 'കട തുറക്കുക' അമർത്തുക.",
    vendorVisibleSusp: "നിങ്ങളുടെ കട \"{name}\" ({id}) സസ്പെൻഡ് ചെയ്തിരിക്കുകയാണ്.",
    howLoginVend: "വ്യാപാരി ലോഗിൻ: വ്യാപാരി ഐഡി അല്ലെങ്കിൽ 10 അക്ക മൊബൈൽ നമ്പറും 4 അക്ക പിന്നും നൽകുക.",
    howLoginCust: "ഉപഭോക്തൃ ലോഗിൻ: മൊബൈലും പിന്നും ഉപയോഗിച്ച് ലോഗിൻ ചെയ്യുക അല്ലെങ്കിൽ രജിസ്റ്റർ ചെയ്യുക.",
    howLocation: "ലൊക്കേഷൻ ഓപ്ഷനുകൾ: ഉപഭോക്താക്കൾക്ക് '🧭 വഴി കാണിക്കുക' വഴി Google Maps തുറക്കാം. വ്യാപാരികൾക്ക് GPS അല്ലെങ്കിൽ '🗺️ സ്ഥലം സ്വമേധയാ തിരഞ്ഞെടുക്കുക' ഉപയോഗിക്കാം.",
    qrExplain: "QR SVG ഡൗൺലോഡ് ചെയ്യുക, ലിങ്ക് പകർത്തുക, അല്ലെങ്കിൽ QR പോസ്റ്റർ പ്രിന്റ് ചെയ്യുക.",
    openToggleExplain: "'കട തുറക്കുക / അടയ്ക്കുക' ബട്ടൺ തത്സമയ നില മാറ്റുന്നു.",
    menuExplain: "ഇനത്തിന്റെ പേര്, വില, വിവരണം, ഫോട്ടോ, വെജ്/നോൺ-വെജ് എന്നിവ ചേർക്കുക.",
    fssaiExplain: "ഭക്ഷണ വ്യാപാരികൾക്ക് 14 അക്ക FSSAI നമ്പർ സേവനങ്ങൾ → ലൈസൻസുകൾ പേജിൽ സേവ് ചെയ്യാം.",
    visibilityExplain: "കാഴ്ചകൾ, QR സ്കാനുകൾ, 100-പോയിന്റ് സ്കോർ, അവലോകന മറുപടികൾ എന്നിവ കാണുക.",
    tvcExplain: "നഗര TVC തിരഞ്ഞെടുക്കുക, ആവശ്യമായ രേഖകൾ, ഔദ്യോഗിക സൈറ്റ്, മലയാളം വീഡിയോ ഗൈഡ് എന്നിവ കാണുക.",
    schemeDetails: "സർക്കാർ പദ്ധതികൾ: PM SVANidhi (രൂ. 15,000 / 25,000 / 50,000), PM MUDRA, e-Shram, Ayushman Bharat.",
    allStatusExplain: "എല്ലാ നിലകളും ടാബിൽ പരാതികൾ, ലൈസൻസുകൾ, വായ്പകൾ, പദ്ധതികൾ എന്നിവയുടെ നില കാണാം.",
    utilKind: { water: "ജലവിതരണം", electricity: "വൈദ്യുതി", waste: "മാലിന്യ ശേഖരണം" },
    updatedWord: "അപ്ഡേറ്റ് ചെയ്തു",
    open: "തുറന്നിരിക്കുന്നു",
    closed: "അടച്ചു",
    newLabel: "പുതിയത്",
    noticesHead: "പുതിയ നഗരസഭാ അറിയിപ്പുകൾ:",
    noNotices: "നിലവിൽ അറിയിപ്പുകളില്ല.",
    themeLangExplain: "മുകളിൽ നിന്ന് 6 ഭാഷകൾ, 4 തീം നിറങ്ങൾ, ലൈറ്റ്/ഡാർക്ക് മോഡ്, റോൾ എന്നിവ മാറ്റുക.",
    rateExplain: "ഹോം പേജിന്റെ താഴെ നിങ്ങളുടെ അവലോകനം സമർപ്പിക്കുക.",
    discoverSortSearchExplain: "പേര്/പ്രദേശം/ഉൽപ്പന്നം തിരയുക, റേറ്റിംഗ്/ശുചിത്വം/വില അനുസരിച്ച് ക്രമീകരിക്കുക.",
    complaintFormExplain: "സൗകര്യം, സ്ഥലം, അടിയന്തരാവസ്ഥ, ഫോട്ടോ എന്നിവ നൽകി പരാതി സമർപ്പിക്കുക.",
    muniOverviewExplain: "സജീവ വ്യാപാരികൾ, അടിയന്തര പരാതികൾ, അറിയിപ്പുകൾ, ശുചിത്വ സ്കോർ എന്നിവ കൈകാര്യം ചെയ്യുക.",
    muniVendorsExplain: "വ്യാപാരികളെ അംഗീകരിക്കുകയോ സസ്പെൻഡ് ചെയ്യുകയോ ചെയ്യുക.",
    muniComplaintsExplain: "പരാതി നില അപ്ഡേറ്റ് ചെയ്ത് പുരോഗതി ചേർക്കുക.",
    cst: ["സമർപ്പിച്ചു", "പരിശോധനയിൽ", "പുരോഗതിയിൽ", "പരിഹരിച്ചു"],
    fallback: "ഞാൻ StreetConnect സഹായമാണ് ({role} · {view}). ഈ പേജിലെ എല്ലാ ഓപ്ഷനുകളും അറിയാൻ താഴെ ടാപ്പ് ചെയ്യുക!"
  }
};

const PAGE_GUIDES = {
  en: {
    home: "Home Page Guide — All Options:\n• Role Switcher (top): Switch between Home, Customer, Vendor, and Municipality.\n• Controls (top-right): 6 Languages, 4 Theme Accents (Cobalt/Emerald/Indigo/Sunset), Light/Dark toggle.\n• Hero CTAs: 'Register as Vendor →' and 'Explore Vendors'.\n• Live Metrics + 3 Role Cards + 'Rate your experience' feedback box.",
    discover: "Customer → Discover — All Options:\n• Top Green Pill: Total open stalls right now + live municipal notices banner.\n• Search & Filter Bar: Search vendor/item/area, Sort (Top rated / Highest hygiene / Lowest avg price), 'Open now' toggle, Category pills (Food, Vegetables, Fruits, Flowers, Clothing, Other).\n• Each Stall Card: Hygiene score badge, 'View & review' (full menu, gallery photos & post review), and '🧭 Get directions' (one-tap current GPS → Google Maps).",
    services: "Customer → Water & waste — All Options:\n• Live neighbourhood tables for Water supply 💧, Electricity ⚡, and Waste pickup 🗑️ published by the Municipality, plus latest Municipal notices.",
    support_c: "Customer → Complaints — All Options:\n• Your name, Facility / service dropdown (select 'Other' for a custom topic), Location, Urgency (Low/Medium/High), Description, optional Issue photo upload, and Submit complaint.",
    about_c: "Customer → Complaint status — All Options:\n• Summary counters across all 4 stages (Submitted → Under review → In progress → Resolved) + live cards showing municipality notes and photo updates.",
    clogin: "Customer Login — All Options:\n• Switch tab between Customer login and Register.\n• Enter your 10-digit mobile number and 4-digit PIN (tap eye icon to show/hide PIN) → Log in to unlock Discover, Water & waste, and Complaints.",
    cregister: "Customer Registration — All Options:\n• Enter Full name, 10-digit Indian mobile number, optional Saved address, Create 4-digit PIN & Confirm PIN → Register immediately creates and signs in your account.",
    login: "Vendor Login — All Options:\n• Switch tab between Vendor login and Register.\n• Sign in with either Vendor ID (e.g. V1002) OR your 10-digit registered mobile number + 4-digit PIN (with eye toggle).",
    register: "Vendor Registration — All Options:\n• Fill Owner Name, Stall Name, Category, Area, City, 6-digit Postal Code, 10-digit Mobile, optional Email, Create & Confirm 4-digit PIN.\n• Stall Location: '📍 Use my current location' (GPS) OR '🗺️ Choose location manually' (street/market search).\n• Optional stall photo → Submit receives your Vendor ID and publishes live immediately.",
    dash: "Vendor → My dashboard — All Options:\n• Status & Open/Close Stall toggle + Vendor ID.\n• QR Panel: Download QR SVG, Copy stall link, Print QR poster.\n• Stall Photos: Add/remove main photo & up to 6 gallery photos.\n• About My Stall & Edit Stall Details (GPS or Manual Location).\n• Products & Prices: Add items (Veg/Non-veg + photo), Mark sold out / available, or Remove.",
    delivery: "Vendor → Delivery apps (Swiggy & Zomato) — 2 Simple Tabs:\n• Live orders: View incoming, in-kitchen & completed orders, try '+ Demo order', Print KOT, open delivery Google Maps ↗, and click Accept / Mark ready / Mark delivered / Decline.\n• Connect apps: 1. Enter your Swiggy & Zomato Partner Restaurant ID & open official Partner portals (plus collapsible Webhook URL for POS). 2. Watch complete YouTube video guides.",
    visibility: "Vendor → Customer visibility — All Options:\n• 4 Live Counters: Profile views, QR scans, Total reviews, Average rating.\n• Customer gain (in days): daily Search & Directory, QR Scans, and Shared Links counts & visual bars (7 / 14 / 30 days).\n• Visibility Score (out of 100) + 'How to grow' action list & Traffic sources chart.\n• Customer gain & growth tools: publish Today's customer offer (shows on Discover), Share on WhatsApp, Copy customer invite, Print QR poster, Open Google Maps pin.\n• Customer reviews list with direct Reply boxes.",
    utilities: "Vendor → Water, waste & electricity — All Options:\n• Live area-wise Water 💧, Electricity ⚡, and Waste 🗑️ timings published by the municipality + Civic notices banner.",
    "support_v:complaints": "Services → Complaints Tab — All Options:\n• Full-screen Services workspace with '← Back' button and 5 Services tabs.\n• File a new facility complaint (choose 'Other' for custom issue, urgency, location, optional photo) — once submitted, view its live progress in All status.",
    "support_v:licence": "Services → Licences Tab — All Options:\n• Food vendors can enter and save their 14-digit FSSAI registration number.\n• Choose your City in the Town Vending Committee dropdown, inspect required documents, open the official city authority website, and watch step-by-step video guides.",
    "support_v:loans": "Services → Loans Tab — All Options:\n• Browse official collateral-free schemes (PM SVANidhi & PM MUDRA Yojana) with exact loan tranches, eligibility, documents checklist, official portals, and video guides.",
    "support_v:schemes": "Services → Schemes Tab — All Options:\n• Filter official government programs (All, Loans, Insurance & pension, Registration & licences, Health), expand cards for full eligibility/docs/steps, and launch official portals.",
    "support_v:status": "Services → All status Tab — Applied Services Only:\n• Displays only applied/submitted Complaints, saved Licences/FSSAI, and submitted Loan applications with live progress tracking. Filter cleanly at the top.",
    dlogin: "Department Login — All Options:\n• Sign in with municipality Department ID and password (eye icon toggles visibility) to open Overview, Vendors, Utilities, Complaints, and Tracking.",
    overview: "Municipality → Overview — All Options:\n• 4 KPI summary cards (Active vendors, Suspended/Pending, Open complaints, Resolved).\n• High-urgency complaints queue + 'Manage all complaints'.\n• Broadcast Notice form (Notice / Water / Waste) & Delete notices.\n• Hygiene Inspections table: update any vendor's score (1–5) live.",
    approvals: "Municipality → Vendors — All Options:\n• Vendor status summary + Filter pills (All / Approved / Suspended / Pending).\n• Table actions: 'Suspend' removes a vendor from Customers immediately; 'Approve' restores live customer visibility.",
    muni_tm: "Municipality → Water / Electricity / Waste — All Options:\n• Edit today's timing strings for every area and click 'Save timings' — updates sync in real time to all Vendors and Customers.",
    complaints_m: "Municipality → Complaints — All Options:\n• Inspect citizen/vendor issue details & photos, advance status dropdown (Submitted → Under review → In progress → Resolved), and add progress notes with optional photo.",
    about_m: "Municipality → Tracking — All Options:\n• Live complaint metrics (Open complaints, Resolution rate %, Active vendors, Active notices) + visual progress bars by Stage and by Facility."
  },
  hi: {
    home: "होम पेज के सभी विकल्प: ऊपर भूमिका स्विचर, 6 भाषाएँ, 4 थीम रंग, लाइट/डार्क बटन, 'विक्रेता के रूप में पंजीकरण', 'विक्रेताओं को देखें', लाइव आँकड़े और अनुभव समीक्षा फ़ॉर्म।",
    discover: "खोजें पेज के सभी विकल्प: खोज बार, क्रमबद्ध मेन्यू (रेटिंग/स्वच्छता/कीमत), 'अभी खुले' फ़िल्टर, श्रेणी बटन, स्वच्छता बैज, 'देखें और समीक्षा करें' और '🧭 रास्ता देखें' (ऑटो GPS Google Maps)।",
    services: "पानी और कचरा के सभी विकल्प: हर क्षेत्र का आज का पानी, बिजली व कचरा समय और नगर पालिका सूचनाएँ।",
    support_c: "शिकायतें के सभी विकल्प: नाम, सुविधा ('अन्य' पर कस्टम विषय), स्थान, प्राथमिकता, विवरण और वैकल्पिक फोटो।",
    about_c: "शिकायत स्थिति के सभी विकल्प: 4 चरणों की संख्या और नगर पालिका के लाइव अपडेट।",
    clogin: "ग्राहक लॉगिन के सभी विकल्प: लॉगिन/पंजीकरण स्विच, 10 अंकों का मोबाइल, 4 अंकों का पिन (आँख आइकन सहित)।",
    cregister: "ग्राहक पंजीकरण के सभी विकल्प: नाम, मोबाइल, डिलीवरी पता, पिन बनाएँ व पुष्टि करें।",
    login: "विक्रेता लॉगिन के सभी विकल्प: विक्रेता आईडी या 10 अंकों का मोबाइल नंबर और 4 अंकों का पिन।",
    register: "विक्रेता पंजीकरण के सभी विकल्प: मालिक व दुकान विवरण, '📍 मेरा वर्तमान स्थान उपयोग करें' (GPS) और '🗺️ मैन्युअल रूप से स्थान चुनें', फोटो, पिन और तुरंत लाइव आईडी।",
    dash: "मेरे डैशबोर्ड के सभी विकल्प: दुकान खोलें/बंद करें, QR SVG डाउनलोड/लिंक कॉपी/पोस्टर प्रिंट, फोटो गैलरी, विवरण व स्थान संपादन, और मेनू आइटम प्रबंधन।",
    delivery: "डिलीवरी ऐप (Swiggy व Zomato): 1. लाइव ऑर्डर में ग्राहक, पता व आइटम देखें, '+ डेमो ऑर्डर' आज़माएँ और स्वीकार/तैयार करें। 2. ऐप जोड़ें में पार्टनर पोर्टल खोलें, आउटलेट आईडी सहेजें और संपूर्ण YouTube वीडियो गाइड देखें।",
    visibility: "ग्राहक दृश्यता के सभी विकल्प: व्यू, QR स्कैन, कुल समीक्षाएँ, रेटिंग, 100-अंक स्कोर, ट्रैफ़िक स्रोत और समीक्षाओं के उत्तर।",
    utilities: "पानी, कचरा और बिजली के सभी विकल्प: अपने क्षेत्र के आज के सरकारी समय और सूचनाएँ।",
    "support_v:complaints": "सेवाएँ → शिकायतें टैब: '← वापस' बटन, ऊपर 5 टैब और नई शिकायत फ़ॉर्म (जमा करने के बाद सभी स्थिति में ट्रैक करें)।",
    "support_v:licence": "सेवाएँ → लाइसेंस टैब: शहर चुनें, आवश्यक दस्तावेज़ देखें, आधिकारिक वेबसाइट और हिंदी/अंग्रेज़ी वीडियो गाइड खोलें।",
    "support_v:loans": "सेवाएँ → ऋण टैब: PM SVANidhi और PM MUDRA ऋण चरण, पात्रता, दस्तावेज़ और आधिकारिक पोर्टल।",
    "support_v:schemes": "सेवाएँ → योजनाएँ टैब: श्रेणी फ़िल्टर (ऋण, बीमा, पंजीकरण, स्वास्थ्य), पात्रता व आवेदन चरण।",
    "support_v:status": "सेवाएँ → सभी स्थिति टैब: केवल आपकी दर्ज शिकायतें, सहेजे गए लाइसेंस/FSSAI और जमा ऋण आवेदन।",
    dlogin: "विभाग लॉगिन: नगर पालिका विभाग आईडी और पासवर्ड।",
    overview: "नगर पालिका सारांश: 4 प्रमुख कार्ड, उच्च प्राथमिकता शिकायतें, सूचना प्रसारण और 1–5 स्वच्छता स्कोर।",
    approvals: "विक्रेता पृष्ठ: सभी/स्वीकृत/निलंबित/लंबित फ़िल्टर और स्वीकृत/निलंबित कार्रवाई।",
    muni_tm: "समय प्रबंधन: हर क्षेत्र का पानी, बिजली व कचरा समय अपडेट कर सहेजें।",
    complaints_m: "शिकायत प्रबंधन: स्थिति अपडेट करें और फोटो के साथ प्रगति जोड़ें।",
    about_m: "ट्रैकिंग: समाधान दर %, चरण और सुविधा-वार चार्ट।"
  },
  kn: {
    home: "ಮುಖಪುಟದ ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು: ಮೇಲಿನ ಪಾತ್ರ ಬದಲಾವಣೆ, 6 ಭಾಷೆಗಳು, 4 ಥೀಮ್ ಬಣ್ಣಗಳು, ತಿಳಿ/ಗಾಢ ಮೋಡ್, ನೋಂದಣಿ/ಅನ್ವೇಷಣೆ ಬಟನ್‌ಗಳು, ಅಂಕಿಅಂಶಗಳು ಮತ್ತು ವಿಮರ್ಶೆ ಫಾರ್ಮ್.",
    discover: "ಹುಡುಕಿ ಪುಟದ ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು: ಹುಡುಕಾಟ, ವಿಂಗಡಣೆ, 'ಈಗ ತೆರೆದಿದೆ' ಮತ್ತು ವರ್ಗದ ಫಿಲ್ಟರ್‌ಗಳು, ಸ್ವಚ್ಛತಾ ಬ್ಯಾಡ್ಜ್, 'ನೋಡಿ ಮತ್ತು ವಿಮರ್ಶಿಸಿ' ಮತ್ತು '🧭 ದಾರಿ ತೋರಿಸಿ' (ಸ್ವಯಂ GPS Google Maps).",
    services: "ನೀರು ಮತ್ತು ಕಸದ ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು: ಪ್ರದೇಶವಾರು ಇಂದಿನ ನೀರು, ವಿದ್ಯುತ್, ಕಸ ಸಂಗ್ರಹ ಸಮಯ ಮತ್ತು ಸೂಚನೆಗಳು.",
    support_c: "ದೂರುಗಳ ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು: ಸೌಲಭ್ಯ ('ಇತರೆ' ಆಯ್ಕೆಯಲ್ಲಿ ಕಸ್ಟಮ್ ವಿಷಯ), ಸ್ಥಳ, ತುರ್ತು ಮತ್ತು ಫೋಟೋ.",
    about_c: "ದೂರಿನ ಸ್ಥಿತಿಯ ಎಲ್ಲಾ ಆಯ್ಕೆಗಳು: 4 ಹಂತಗಳ ಸಂಖ್ಯೆ ಮತ್ತು ನಗರಪಾಲಿಕೆ ಪ್ರಗತಿ ಟಿಪ್ಪಣಿಗಳು.",
    clogin: "ಗ್ರಾಹಕ ಲಾಗಿನ್ ಆಯ್ಕೆಗಳು: ಲಾಗಿನ್/ನೋಂದಣಿ ಟ್ಯಾಬ್, 10 ಅಂಕಿಯ ಮೊಬೈಲ್, 4 ಅಂಕಿಯ ಪಿನ್ (ಕಣ್ಣಿನ ಐಕಾನ್).",
    cregister: "ಗ್ರಾಹಕ ನೋಂದಣಿ ಆಯ್ಕೆಗಳು: ಹೆಸರು, ಮೊಬೈಲ್, ವಿಳಾಸ, ಪಿನ್ ರಚನೆ ಮತ್ತು ದೃಢೀಕರಣ.",
    login: "ವ್ಯಾಪಾರಿ ಲಾಗಿನ್ ಆಯ್ಕೆಗಳು: ವ್ಯಾಪಾರಿ ಐಡಿ ಅಥವಾ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ ಮತ್ತು 4 ಅಂಕಿಯ ಪಿನ್.",
    register: "ವ್ಯಾಪಾರಿ ನೋಂದಣಿ ಆಯ್ಕೆಗಳು: ಅಂಗಡಿ ವಿವರ, '📍 ನನ್ನ ಪ್ರಸ್ತುತ ಸ್ಥಳ ಬಳಸಿ' ಮತ್ತು '🗺️ ಸ್ಥಳವನ್ನು ಕೈಯಾರೆ ಆಯ್ಕೆಮಾಡಿ', ಫೋಟೋ ಮತ್ತು ಪಿನ್.",
    dash: "ನನ್ನ ಡ್ಯಾಶ್‌ಬೋರ್ಡ್ ಆಯ್ಕೆಗಳು: ಅಂಗಡಿ ತೆರೆಯಿರಿ/ಮುಚ್ಚಿ, QR SVG/ಲಿಂಕ್/ಪೋಸ್ಟರ್ ಪ್ರಿಂಟ್, ಫೋಟೋ ಗ್ಯಾಲರಿ, ವಿವರ/ಸ್ಥಳ ತಿದ್ದುಪಡಿ ಮತ್ತು ಮೆನು ಐಟಂಗಳು.",
    delivery: "ಡೆಲಿವರಿ ಆ್ಯಪ್‌ಗಳು (Swiggy & Zomato): 1. ಲೈವ್ ಆರ್ಡರ್‌ಗಳಲ್ಲಿ ಗ್ರಾಹಕರು, ವಿಳಾಸ ಮತ್ತು ಐಟಂ ನೋಡಿ, '+ ಡೆಮೊ ಆರ್ಡರ್' ಪ್ರಯತ್ನಿಸಿ ಮತ್ತು ಸ್ವೀಕರಿಸಿ. 2. ಆ್ಯಪ್‌ಗಳನ್ನು ಸಂಪರ್ಕಿಸಿ ಟ್ಯಾಬ್‌ನಲ್ಲಿ ಔಟ್‌ಲೆಟ್ ಐಡಿ ಉಳಿಸಿ ಮತ್ತು YouTube ವೀಡಿಯೊ ಮಾರ್ಗದರ್ಶಿ ನೋಡಿ.",
    visibility: "ಗ್ರಾಹಕರ ಗೋಚರತೆ ಆಯ್ಕೆಗಳು: ವೀಕ್ಷಣೆಗಳು, QR ಸ್ಕ್ಯಾನ್, ವಿಮರ್ಶೆಗಳು, 100-ಅಂಕ ಸ್ಕೋರ್, ಟ್ರಾಫಿಕ್ ಮೂಲಗಳು ಮತ್ತು ವಿಮರ್ಶೆ ಉತ್ತರಗಳು.",
    utilities: "ನೀರು, ಕಸ ಮತ್ತು ವಿದ್ಯುತ್ ಆಯ್ಕೆಗಳು: ನಿಮ್ಮ ಪ್ರದೇಶದ ಇಂದಿನ ಸಮಯಗಳು ಮತ್ತು ಸೂಚನೆಗಳು.",
    "support_v:complaints": "ಸೇವೆಗಳು → ದೂರುಗಳು ಟ್ಯಾಬ್: '← ಹಿಂದೆ' ಬಟನ್, 5 ಟ್ಯಾಬ್‌ಗಳು ಮತ್ತು ದೂರು ಸಲ್ಲಿಕೆ ಫಾರ್ಮ್ (ಸಲ್ಲಿಸಿದ ನಂತರ ಎಲ್ಲಾ ಸ್ಥಿತಿಯಲ್ಲಿ ನೋಡಿ).",
    "support_v:licence": "ಸೇವೆಗಳು → ಪರವಾನಗಿಗಳು ಟ್ಯಾಬ್: ನಗರದ TVC ಆಯ್ಕೆಮಾಡಿ, ಅಗತ್ಯ ದಾಖಲೆಗಳು, ಅಧಿಕೃತ ಸೈಟ್ ಮತ್ತು ಕನ್ನಡ ವೀಡಿಯೊ ಮಾರ್ಗದರ್ಶಿ ನೋಡಿ.",
    "support_v:loans": "ಸೇವೆಗಳು → ಸಾಲ ಟ್ಯಾಬ್: PM SVANidhi ಮತ್ತು PM MUDRA ಸಾಲದ ವಿವರ, ಅರ್ಹತೆ ಮತ್ತು ಅಧಿಕೃತ ಪೋರ್ಟಲ್‌ಗಳು.",
    "support_v:schemes": "ಸೇವೆಗಳು → ಯೋಜನೆಗಳು ಟ್ಯಾಬ್: ವರ್ಗದ ಫಿಲ್ಟರ್ ಮತ್ತು ಎಲ್ಲಾ ಸರ್ಕಾರಿ ಯೋಜನೆಗಳ ಸಂಪೂರ್ಣ ಮಾಹಿತಿ.",
    "support_v:status": "ಸೇವೆಗಳು → ಎಲ್ಲಾ ಸ್ಥಿತಿ ಟ್ಯಾಬ್: ನೀವು ಅರ್ಜಿ ಸಲ್ಲಿಸಿದ ದೂರುಗಳು, ಪರವಾನಗಿ/FSSAI ಮತ್ತು ಸಾಲದ ಅರ್ಜಿಗಳನ್ನು ಮಾತ್ರ ತೋರಿಸುತ್ತದೆ.",
    dlogin: "ಇಲಾಖೆ ಲಾಗಿನ್: ಇಲಾಖೆ ಐಡಿ ಮತ್ತು ಪಾಸ್‌ವರ್ಡ್.",
    overview: "ನಗರಪಾಲಿಕೆ ಸಾರಾಂಶ: 4 ಕಾರ್ಡ್‌ಗಳು, ತುರ್ತು ದೂರುಗಳು, ಸೂಚನೆ ಪ್ರಕಟಣೆ ಮತ್ತು 1–5 ಸ್ವಚ್ಛತಾ ಅಂಕ.",
    approvals: "ವ್ಯಾಪಾರಿಗಳು: ಫಿಲ್ಟರ್ ಮತ್ತು ಅನುಮೋದಿಸಿ/ಅಮಾನತುಗೊಳಿಸಿ ಬಟನ್‌ಗಳು.",
    muni_tm: "ಸಮಯ ಸಂಪಾದನೆ: ನೀರು, ವಿದ್ಯುತ್ ಮತ್ತು ಕಸ ಸಂಗ್ರಹ ಸಮಯ ಉಳಿಸಿ.",
    complaints_m: "ದೂರು ನಿರ್ವಹಣೆ: ಸ್ಥಿತಿ ಬದಲಿಸಿ ಮತ್ತು ಪ್ರಗತಿ ಫೋಟೋ/ಟಿಪ್ಪಣಿ ಸೇರಿಸಿ.",
    about_m: "ಟ್ರ್ಯಾಕಿಂಗ್: ಪರಿಹಾರ ದರ %, ಹಂತಗಳು ಮತ್ತು ಸೌಲಭ್ಯವಾರು ಪಟ್ಟಿ."
  },
  te: {
    home: "హోమ్ పేజీ ఎంపికలు: పాత్ర మార్పు, 6 భాషలు, 4 థీమ్ రంగులు, లైట్/డార్క్, నమోదు/వెతకండి మరియు సమీక్ష ఫారమ్.",
    discover: "వెతకండి ఎంపికలు: శోధన, క్రమబద్ధీకరణ, ఇప్పుడు తెరిచినవి, వర్గాలు, పరిశుభ్రత బ్యాడ్జ్, మెనూ & Google Maps 'దారి చూపండి'.",
    services: "నీరు & చెత్త ఎంపికలు: నేటి నీరు, విద్యుత్, చెత్త సమయాలు మరియు నోటీసులు.",
    support_c: "ఫిర్యాదులు ఎంపికలు: సౌకర్యం, స్థానం, అత్యవసర స్థాయి, ఫోటో మరియు సమర్పణ.",
    about_c: "ఫిర్యాదు స్థితి ఎంపికలు: 4 దశల సంఖ్య మరియు మున్సిపల్ అప్‌డేట్స్.",
    clogin: "కస్టమర్ లాగిన్ ఎంపికలు: లాగిన్/నమోదు ట్యాబ్, మొబైల్, 4 అంకెల పిన్.",
    cregister: "కస్టమర్ నమోదు ఎంపికలు: పూర్తి పేరు, మొబైల్, చిరునామా మరియు పిన్.",
    login: "వ్యాపారి లాగిన్ ఎంపికలు: వ్యాపారి ఐడి లేదా మొబైల్ నంబర్ మరియు 4 అంకెల పిన్.",
    register: "వ్యాపారి నమోదు ఎంపికలు: స్టాల్ వివరాలు, '📍 నా ప్రస్తుత స్థానాన్ని ఉపయోగించు' మరియు '🗺️ మాన్యువల్‌గా స్థానం ఎంచుకోండి', ఫోటో.",
    dash: "నా డ్యాష్‌బోర్డ్ ఎంపికలు: స్టాల్ తెరవండి/మూయండి, QR డౌన్‌లోడ్/ప్రింట్, ఫోటోలు, స్థలం సవరణ, మెనూ ఐటమ్స్.",
    delivery: "డెలివరీ యాప్స్ (Swiggy & Zomato): 1. లైవ్ ఆర్డర్లలో '+ డెమో ఆర్డర్' ప్రయత్నించి ఆమోదించండి. 2. యాప్స్ కనెక్ట్ చేయండి లో మీ అవుట్‌లెట్ ఐడి సేవ్ చేసి పూర్తి YouTube వీడియో గైడ్‌లు చూడండి.",
    visibility: "కస్టమర్ దృశ్యమానత ఎంపికలు: వీక్షణలు, QR స్కాన్లు, 100-పాయింట్ల స్కోరు, ట్రాఫిక్ & సమీక్షల సమాధానం.",
    utilities: "నీరు, చెత్త & విద్యుత్ ఎంపికలు: మీ ప్రాంత నేటి సమయాలు.",
    "support_v:complaints": "సేవలు → ఫిర్యాదులు ట్యాబ్: '← వెనుకకు' బటన్, 5 ట్యాబ్‌లు మరియు ఫిర్యాదు ఫారమ్ (అన్ని స్థితిగతులలో స్థితి చూడండి).",
    "support_v:licence": "సేవలు → లైసెన్సులు ట్యాబ్: నగర TVC ఎంచుకోండి, పత్రాలు, అధికారిక సైట్ మరియు వీడియో గైడ్.",
    "support_v:loans": "సేవలు → రుణాలు ట్యాబ్: PM SVANidhi & PM MUDRA రుణ వివరాలు.",
    "support_v:schemes": "సేవలు → పథకాలు ట్యాబ్: వర్గ ఫిల్టర్లు మరియు అన్ని ప్రభుత్వ పథకాలు.",
    "support_v:status": "సేవలు → అన్ని స్థితిగతులు ట్యాబ్: మీరు దరఖాస్తు చేసిన ఫిర్యాదులు, లైసెన్సులు/FSSAI & రుణాలను మాత్రమే చూపిస్తుంది.",
    dlogin: "విభాగం లాగిన్: ఐడి మరియు పాస్‌వర్డ్.",
    overview: "మున్సిపాలిటీ సారాంశం: గణాంకాలు, అత్యవసర ఫిర్యాదులు, నోటీసు ప్రచురణ, పరిశుభ్రత స్కోర్లు.",
    approvals: "వ్యాపారులు: ఆమోదించండి లేదా సస్పెండ్ చేయండి.",
    muni_tm: "సమయాలు: ప్రాంతాల వారీగా నీరు, విద్యుత్, చెత్త సమయాలు సేవ్ చేయండి.",
    complaints_m: "ఫిర్యాదులు: స్థితి నవీకరించి పురోగతి జోడించండి.",
    about_m: "ట్రాకింగ్: పరిష్కార రేటు మరియు దశల వారీ వివరాలు."
  },
  ta: {
    home: "முகப்புப் பக்க விருப்பங்கள்: பாத்திரம், 6 மொழிகள், 4 தீம் நிறங்கள், வெளிச்சம்/இருள், பதிவு/தேடல் மற்றும் மதிப்புரைப் படிவம்.",
    discover: "தேடுங்கள் விருப்பங்கள்: தேடல், வரிசைப்படுத்தல், திறந்த கடைகள், வகைகள், சுகாதாரம், மெனு & Google Maps 'வழி காட்டு'.",
    services: "தண்ணீர் & கழிவு விருப்பங்கள்: இன்றைய தண்ணீர், மின்சாரம், கழிவு நேரங்கள் மற்றும் அறிவிப்புகள்.",
    support_c: "புகார்கள் விருப்பங்கள்: வசதி, இடம், அவசரம், படம் மற்றும் சமர்ப்பிப்பு.",
    about_c: "புகார் நிலை விருப்பங்கள்: 4 நிலைகளின் எண்ணிக்கை மற்றும் நகராட்சி புதுப்பிப்புகள்.",
    clogin: "வாடிக்கையாளர் உள்நுழைவு விருப்பங்கள்: உள்நுழைவு/பதிவு தாவல், கைபேசி, 4 இலக்க பின்.",
    cregister: "வாடிக்கையாளர் பதிவு விருப்பங்கள்: பெயர், கைபேசி, முகவரி மற்றும் பின்.",
    login: "வியாபாரி உள்நுழைவு விருப்பங்கள்: வியாபாரி எண் அல்லது கைபேசி எண் மற்றும் 4 இலக்க பின்.",
    register: "வியாபாரி பதிவு விருப்பங்கள்: கடை விவரம், '📍 என் தற்போதைய இடத்தைப் பயன்படுத்து' & '🗺️ கைமுறையாக இடத்தைத் தேர்ந்தெடு'.",
    dash: "என் முகப்புப் பலகை விருப்பங்கள்: கடை திற/மூடு, QR பதிவிறக்கு/அச்சிடு, படங்கள், இடம் மாற்றம், மெனு.",
    delivery: "டெலிவரி செயலிகள் (Swiggy & Zomato): 1. நேரலை ஆர்டர்களில் '+ மாதிரி ஆர்டர்' முயற்சி செய்து ஏற்கவும். 2. செயலிகளை இணை தாவலில் அவுட்லெட் எண் சேமித்து முழு YouTube வீடியோக்களைப் பாருங்கள்.",
    visibility: "வாடிக்கையாளர் பார்வை விருப்பங்கள்: பார்வைகள், QR ஸ்கேன்கள், 100-புள்ளி மதிப்பெண் & மதிப்புரை பதில்.",
    utilities: "தண்ணீர், கழிவு & மின்சாரம் விருப்பங்கள்: பகுதி நேரங்கள்.",
    "support_v:complaints": "சேவைகள் → புகார்கள் தாவல்: '← பின்செல்' பொத்தான், 5 தாவல்கள் மற்றும் புகார் படிவம் (அனைத்து நிலைகளில் நிலை காண்க).",
    "support_v:licence": "சேவைகள் → உரிமங்கள் தாவல்: நகர TVC, ஆவணங்கள், அதிகாரப்பூர்வ தளம் & வீடியோ.",
    "support_v:loans": "சேவைகள் → கடன்கள் தாவல்: PM SVANidhi & PM MUDRA கடன் விவரங்கள்.",
    "support_v:schemes": "சேவைகள் → திட்டங்கள் தாவல்: வகை வடிகட்டிகள் & அனைத்து அரசு திட்டங்கள்.",
    "support_v:status": "சேவைகள் → அனைத்து நிலைகள் தாவல்: நீங்கள் விண்ணப்பித்த புகார்கள், உரிமங்கள்/FSSAI & கடன்கள் மட்டும் காண்பிக்கப்படும்.",
    dlogin: "துறை உள்நுழைவு: துறை எண் மற்றும் கடவுச்சொல்.",
    overview: "நகராட்சி மேலோட்டம்: புள்ளிவிவரங்கள், அவசர புகார்கள், அறிவிப்பு & சுகாதார மதிப்பெண்.",
    approvals: "வியாபாரிகள்: அங்கீகரி அல்லது இடைநீக்கம் செய்.",
    muni_tm: "நேரங்கள்: தண்ணீர், மின்சாரம், கழிவு நேரங்களைப் புதுப்பிக்கவும்.",
    complaints_m: "புகார்கள்: நிலையைப் புதுப்பித்து முன்னேற்றம் சேர்க்கவும்.",
    about_m: "கண்காணிப்பு: தீர்வு விகிதம் & நிலை விவரங்கள்."
  },
  ml: {
    roles: { customer: "ഉപഭോക്താവ്", vendor: "വ്യാപാരി", municipality: "നഗരസഭ" },
    home: "ഹോം പേജ് ഓപ്ഷനുകൾ: റോൾ, 6 ഭാഷകൾ, 4 തീം നിറങ്ങൾ, ലൈറ്റ്/ഡാർക്ക്, രജിസ്റ്റർ/തിരയൽ, റിവ്യൂ ഫോം.",
    discover: "കണ്ടെത്തുക ഓപ്ഷനുകൾ: തിരയൽ, ക്രമീകരണം, തുറന്ന കടകൾ, വിഭാഗങ്ങൾ, ശുചിത്വം, മെനു & Google Maps 'വഴി കാണിക്കുക'.",
    services: "വെള്ളവും മാലിന്യവും ഓപ്ഷനുകൾ: ഇന്നത്തെ സമയക്രമവും അറിയിപ്പുകളും.",
    support_c: "പരാതികൾ ഓപ്ഷനുകൾ: സൗകര്യം, സ്ഥലം, അടിയന്തരാവസ്ഥ, ഫോട്ടോ.",
    about_c: "പരാതി നില ഓപ്ഷനുകൾ: 4 ഘട്ടങ്ങളുടെ എണ്ണവും നഗരസഭാ അപ്ഡേറ്റുകളും.",
    clogin: "ഉപഭോക്തൃ ലോഗിൻ ഓപ്ഷനുകൾ: ലോഗിൻ/രജിസ്റ്റർ ടാബ്, മൊബൈൽ, 4 അക്ക പിൻ.",
    cregister: "ഉപഭോക്തൃ രജിസ്ട്രേഷൻ ഓപ്ഷനുകൾ: പേര്, മൊബൈൽ, വിലാസം, പിൻ.",
    login: "വ്യാപാരി ലോഗിൻ ഓപ്ഷനുകൾ: വ്യാപാരി ഐഡി അല്ലെങ്കിൽ മൊബൈലും 4 അക്ക പിന്നും.",
    register: "വ്യാപാരി രജിസ്ട്രേഷൻ ഓപ്ഷനുകൾ: കട വിവരങ്ങൾ, GPS & '🗺️ സ്ഥലം സ്വമേധയാ തിരഞ്ഞെടുക്കുക'.",
    dash: "എന്റെ ഡാഷ്ബോർഡ് ഓപ്ഷനുകൾ: കട തുറക്കുക/അടയ്ക്കുക, QR പ്രിന്റ്/ലിങ്ക്, ഫോട്ടോകൾ, സ്ഥലം, മെനു.",
    delivery: "ഡെലിവറി ആപ്പുകൾ (Swiggy & Zomato): 1. ലൈവ് ഓർഡറുകളിൽ '+ ഡെമോ ഓർഡർ' പരീക്ഷിച്ച് സ്വീകരിക്കുക. 2. ആപ്പുകൾ ബന്ധിപ്പിക്കുക ടാബിൽ ഔട്ട്‌ലെറ്റ് ഐഡി സേവ് ചെയ്ത് YouTube വീഡിയോ ഗൈഡുകൾ കാണുക.",
    visibility: "ഉപഭോക്തൃ ദൃശ്യത ഓപ്ഷനുകൾ: കാഴ്ചകൾ, QR സ്കാനുകൾ, 100-പോയിന്റ് സ്കോർ, റിവ്യൂ മറുപടി.",
    utilities: "വെള്ളം, മാലിന്യം & വൈദ്യുതി ഓപ്ഷനുകൾ: ഇന്നത്തെ സമയക്രമം.",
    "support_v:complaints": "സേവനങ്ങൾ → പരാതികൾ ടാബ്: '← തിരികെ' ബട്ടൺ, 5 ടാബുകൾ, പരാതി ഫോം (എല്ലാ നിലകളിലും സ്റ്റാറ്റസ് കാണുക).",
    "support_v:licence": "സേവനങ്ങൾ → ലൈസൻസുകൾ ടാബ്: നഗര TVC, രേഖകൾ, സൈറ്റ്, വീഡിയോ.",
    "support_v:loans": "സേവനങ്ങൾ → വായ്പകൾ ടാബ്: PM SVANidhi & PM MUDRA വിവരങ്ങൾ.",
    "support_v:schemes": "സേവനങ്ങൾ → പദ്ധതികൾ ടാബ്: വിഭാഗം ഫിൽട്ടറുകളും സർക്കാർ പദ്ധതികളും.",
    "support_v:status": "സേവനങ്ങൾ → എല്ലാ നിലകളും ടാബ്: നിങ്ങൾ അപേക്ഷിച്ച പരാതികൾ, ലൈസൻസ്/FSSAI, വായ്പകൾ എന്നിവ മാത്രം കാണിക്കുന്നു.",
    dlogin: "ഡിപ്പാർട്ട്‌മെന്റ് ലോഗിൻ: ഐഡിയും പാസ്‌വേഡും.",
    overview: "നഗരസഭ അവലോകനം: സ്ഥിതിവിവരക്കണക്കുകൾ, അടിയന്തര പരാതികൾ, അറിയിപ്പ്, ശുചിത്വ സ്കോർ.",
    approvals: "വ്യാപാരികൾ: അംഗീകരിക്കുക അല്ലെങ്കിൽ സസ്പെൻഡ് ചെയ്യുക.",
    muni_tm: "സമയക്രമം: വെള്ളം, വൈദ്യുതി, മാലിന്യ സമയം സേവ് ചെയ്യുക.",
    complaints_m: "പരാതികൾ: നില അപ്ഡേറ്റ് ചെയ്ത് പുരോഗതി ചേർക്കുക.",
    about_m: "ട്രാക്കിംഗ്: പരിഹാര നിരക്കും ഘട്ടങ്ങളും."
  }
};

const PAGE_OPTIONS = {
  home: ["All options on this page", "Switch role at top", "Theme & language", "Rate StreetConnect"],
  clogin: ["All options on this page", "Customer login", "Register", "Theme & language"],
  cregister: ["All options on this page", "Register", "Customer login", "Theme & language"],
  discover: ["All options on this page", "Search & sort stalls", "Get directions help", "Hygiene & ratings", "View menu & reviews"],
  services: ["All options on this page", "Water & waste timings", "Municipal notices"],
  support_c: ["All options on this page", "File a complaint", "Complaint stages"],
  about_c: ["All options on this page", "Complaint stages", "File a complaint"],
  login: ["All options on this page", "Vendor login", "How to register"],
  register: ["All options on this page", "Set stall location", "How to register", "Vendor login"],
  dash: ["All options on this page", "Open / Close stall", "QR poster & copy link", "Set stall location", "Add & manage menu items"],
  delivery: ["All options on this page", "Live orders", "Connect apps", "Save 14-digit FSSAI"],
  visibility: ["All options on this page", "Customer gain & offers", "Audit my stall", "Visibility score checklist", "Reply to reviews"],
  utilities: ["All options on this page", "Water & waste timings", "Back to dashboard"],
  "support_v:complaints": ["All options on this page", "File a complaint", "All status summary", "Back to dashboard"],
  "support_v:licence": ["All options on this page", "Select city TVC", "Save 14-digit FSSAI", "All status summary", "Back to dashboard"],
  "support_v:loans": ["All options on this page", "PM SVANidhi & MUDRA", "All status summary", "Back to dashboard"],
  "support_v:schemes": ["All options on this page", "Official loans & licences", "PM SVANidhi & MUDRA", "All status summary", "Back to dashboard"],
  "support_v:status": ["All options on this page", "All status summary", "File a complaint", "PM SVANidhi & MUDRA", "Back to dashboard"],
  dlogin: ["All options on this page", "Department login", "Theme & language"],
  overview: ["All options on this page", "Live briefing", "Broadcast municipal notice", "Update hygiene scores", "High urgency complaints"],
  approvals: ["All options on this page", "Approve or suspend vendors", "Live briefing"],
  muni_tm: ["All options on this page", "Update timings", "Water & waste timings"],
  complaints_m: ["All options on this page", "Update complaint progress", "Complaint stages", "High urgency complaints"],
  about_m: ["All options on this page", "Complaint stages", "Live briefing"]
};

async function callGeminiIfConfigured({ db, sessions, role, view, subView, query, lang, userArea, history }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  try {
    const vendors = db.prepare("SELECT id, name, cat, area, open, st, hyg FROM vendors WHERE st = 'approved'").all();
    const prods = db.prepare("SELECT vendor_id, name, price, veg, sold_out FROM products").all();
    const notices = db.prepare("SELECT kind, message FROM notices ORDER BY id DESC LIMIT 5").all();
    const langNames = { en: "English", hi: "Hindi", kn: "Kannada", te: "Telugu", ta: "Tamil", ml: "Malayalam" };
    const sys = [
      `You are StreetConnect Help, a Google-Assistant-level AI expert for the StreetConnect web app.`,
      `ALWAYS reply strictly in ${langNames[lang] || "English"}. Never mention demo credentials.`,
      `Active role: ${role}. Active view: ${view}${subView ? ` -> subTab: ${subView}` : ""}.`,
      `Full context of current screen options:\n${PAGE_GUIDES.en[view === "support" && role === "vendor" ? `support_v:${subView || "complaints"}` : view] || PAGE_GUIDES.en.home}`,
      `Live SQLite snapshot: Vendors=${JSON.stringify(vendors)}; Products=${JSON.stringify(prods.slice(0, 35))}; Notices=${JSON.stringify(notices)}.`,
      userArea ? `User area: ${userArea}.` : ""
    ].filter(Boolean).join("\n");

    const contents = [
      ...(Array.isArray(history) ? history : []).map((h) => ({
        role: h.role === "assistant" ? "model" : "user",
        parts: [{ text: String(h.text || "") }]
      })),
      { role: "user", parts: [{ text: query }] }
    ];

    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: sys }] },
          contents,
          generationConfig: { temperature: 0.35, maxOutputTokens: 380 }
        }),
        signal: AbortSignal.timeout(7000)
      }
    );
    if (!res.ok) return null;
    const data = await res.json();
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text ? text.trim() : null;
  } catch {
    return null;
  }
}

export async function runAssistant({ db, sessions, role = "customer", view = "home", subView = "", query = "", lang = "en", userArea = "", history = [] }) {
  const L = TR[lang] ? lang : "en";
  const T = TR[L];
  const guides = { ...PAGE_GUIDES.en, ...(PAGE_GUIDES[L] || {}) };
  const lq = String(query || "").trim().toLowerCase();

  const effectiveSv = ["complaints", "licence", "loans", "schemes", "status"].includes(subView) ? subView : "complaints";
  const guideKey =
    view === "support" && role === "customer" ? "support_c" :
    view === "about" && role === "customer" ? "about_c" :
    view === "support" && role === "vendor" ? `support_v:${effectiveSv}` :
    view === "complaints" && role === "municipality" ? "complaints_m" :
    view === "about" && role === "municipality" ? "about_m" :
    ["water", "electricity", "waste"].includes(view) && role === "municipality" ? "muni_tm" :
    view;

  function pageChips(actions = []) {
    const base = PAGE_OPTIONS[guideKey] || PAGE_OPTIONS.home;
    if (!actions || !actions.length) return base;
    const actLabels = new Set(actions.map((a) => a.label));
    return base.filter((x) => !actLabels.has(x));
  }

  // Optional Gemini API when configured
  if (lq && process.env.GEMINI_API_KEY) {
    const llmReply = await callGeminiIfConfigured({ db, sessions, role, view, subView, query, lang: L, userArea, history });
    if (llmReply) return { reply: llmReply, actions: [], suggestions: pageChips() };
  }

  // 1. Greetings / Identity
  if (/^(hi+|hello+|hey+|namaste|ನಮಸ್ಕಾರ|नमस्ते|హలో|నమస్కారం|வணக்கம்|നമസ്കാരം)\b[!?. ]*$/i.test(lq) || /who are you|what can you do|act as/i.test(lq)) {
    return {
      reply: `${T.greet}\n\n${guides[guideKey] || guides.home}`,
      actions: [],
      suggestions: pageChips()
    };
  }
  if (/^(thank|thanks|thank you|thx|ok|okay|got it|ಧನ್ಯವಾದ|धन्यवाद|థాంక్స్|நன்றி|നന്ദി)\b/i.test(lq)) {
    return { reply: T.thanks, actions: [], suggestions: pageChips() };
  }

  // 2. Full Page Options / Guide this page
  if (!lq || /all options|guide|how.*use|this page|tour|what do i do|सब विकल्प|सभी विकल्प|ಎಲ್ಲಾ ಆಯ್ಕೆ|ಅన్ని ఎంపికలు|அனைத்து விருப்ப|എല്ലാ ഓപ്ഷന|ಮಾರ್ಗದರ್ಶನ|मार्गदर्शन/i.test(lq)) {
    const actions = [];
    if (role === "vendor" && !sessions.vendor && view !== "register") {
      actions.push({ label: "Vendor login", go: "login", role: "vendor" });
      actions.push({ label: "Register", go: "register", role: "vendor" });
    } else if (role === "municipality" && !sessions.municipality) {
      actions.push({ label: "Department login", go: "dlogin", role: "municipality" });
    } else if (role === "customer" && !sessions.customer && view !== "cregister") {
      actions.push({ label: "Customer login", go: "clogin", role: "customer" });
      actions.push({ label: "Register", go: "cregister", role: "customer" });
    } else if (guideKey.startsWith("support_v:") && sessions.vendor) {
      actions.push({ label: "Back to dashboard", go: "dash", role: "vendor" });
    }
    const guideText = guides[guideKey] || guides.home;
    return { reply: !lq ? `${T.greet}\n\n${guideText}` : guideText, actions, suggestions: pageChips(actions) };
  }

  // 3. Detailed Per-Option Help Handlers (matching every button/control across every screen!)
  if (/back to dashboard|डैशबोर्ड पर वापस|ಡ್ಯಾಶ್‌ಬೋರ್ಡ್‌ಗೆ ಹಿಂತಿರುಗಿ/i.test(lq) && sessions.vendor) {
    return {
      reply: guides[guideKey] || guides.dash,
      actions: [{ label: "My dashboard", go: "dash", role: "vendor" }],
      suggestions: pageChips()
    };
  }
  if (/qr|poster|copy link|पोस्टर|ಪೋಸ್ಟರ್|పోస్టర్|போஸ்டர்|പോസ്റ്റർ/i.test(lq)) {
    return { reply: T.qrExplain, actions: sessions.vendor ? [{ label: "My dashboard", go: "dash", role: "vendor" }] : [], suggestions: pageChips() };
  }
  if (/open \/ close|close stall|\bopen stall\b|खोलें \/ बंद|ತೆರೆಯಿರಿ \/ ಮುಚ್ಚಿ/i.test(lq)) {
    return { reply: T.openToggleExplain, actions: sessions.vendor ? [{ label: "My dashboard", go: "dash", role: "vendor" }] : [], suggestions: pageChips() };
  }
  if (/manage menu|add.*menu|menu item|sold out|मेनू आइटम|ಮೆನು ಐಟಂ|మెనూ ఐటమ్స్|மெனு பொருட்|മെനു ഇനങ്ങ/i.test(lq)) {
    return { reply: T.menuExplain, actions: sessions.vendor ? [{ label: "My dashboard", go: "dash", role: "vendor" }] : [], suggestions: pageChips() };
  }
  if (/swiggy|zomato|delivery app|live order|connect app|webhook|partner api/i.test(lq)) {
    let extra = "";
    if (sessions.vendor) {
      const linked = db.prepare("SELECT app, outlet_id, api_provider FROM partner_integrations WHERE vendor_id = ?").all(sessions.vendor.uid);
      const pend = db.prepare("SELECT COUNT(*) AS c FROM partner_orders WHERE vendor_id = ? AND status = 'incoming'").get(sessions.vendor.uid).c;
      extra = `\n\nLive status: ${linked.length ? linked.map((x) => `${x.app.toUpperCase()} (${x.outlet_id}, ${x.api_provider})`).join(", ") : "None linked yet"} · Incoming orders waiting: ${pend}.`;
    }
    return {
      reply: (T.partnerExplain || PAGE_GUIDES.en.delivery) + extra,
      actions: sessions.vendor ? [{ label: "Delivery apps", go: "delivery", role: "vendor" }] : [],
      suggestions: pageChips()
    };
  }
  if (/14-digit fssai|save.*fssai|fssai/i.test(lq)) {
    return { reply: T.fssaiExplain, actions: sessions.vendor ? [{ label: "Licences", go: "licence", role: "vendor" }] : [], suggestions: pageChips() };
  }
  if (/views & qr|visibility score checklist|reply to review|customer gain|today.*offer|whatsapp.*invite/i.test(lq)) {
    return { reply: T.visibilityExplain, actions: sessions.vendor ? [{ label: "Customer visibility", go: "visibility", role: "vendor" }] : [], suggestions: pageChips() };
  }
  if (/select city tvc|town vending|tvc/i.test(lq)) {
    return { reply: T.tvcExplain, actions: sessions.vendor ? [{ label: "Licences", go: "licence", role: "vendor" }] : [], suggestions: pageChips() };
  }
  if (/all status summary|status of|complaints.*licence.*loans/i.test(lq)) {
    return { reply: T.allStatusExplain, actions: sessions.vendor ? [{ label: "All status", go: "status", role: "vendor" }] : [], suggestions: pageChips() };
  }
  if (/theme & language|switch role|रेटिंग|rate streetconnect|रंग|ಥೀಮ್|భాష|தீம்|തീം/i.test(lq)) {
    return { reply: /rate|रेट|ರೇಟಿಂಗ್|రేటింగ్|மதிப்பீடு|റേറ്റ്/i.test(lq) ? T.rateExplain : T.themeLangExplain, actions: [], suggestions: pageChips() };
  }
  if (/search & sort|hygiene & rating|view menu & (?:order|review)|मेनू और समीक्षा|ಮೆನು ಮತ್ತು ವಿಮರ್ಶೆ|మెనూ & సమీక్షలు|மெனு & மதிப்புரைகள்|മെനുവും അവലോകനങ്ങളും/i.test(lq)) {
    return { reply: T.discoverSortSearchExplain, actions: sessions.customer ? [{ label: "Discover", go: "discover", role: "customer" }] : [], suggestions: pageChips() };
  }
  if (/file a complaint|complaint stage/i.test(lq) && role !== "municipality") {
    return { reply: T.complaintFormExplain, actions: sessions.vendor ? [{ label: "Complaints", go: "complaints", role: "vendor" }] : (sessions.customer ? [{ label: "Complaints", go: "support", role: "customer" }] : []), suggestions: pageChips() };
  }
  if (/broadcast municipal notice|update hygiene score/i.test(lq) && role === "municipality") {
    return { reply: T.muniOverviewExplain, actions: sessions.municipality ? [{ label: "Overview", go: "overview", role: "municipality" }] : [], suggestions: pageChips() };
  }
  if (/approve or suspend/i.test(lq) && role === "municipality") {
    return { reply: T.muniVendorsExplain, actions: sessions.municipality ? [{ label: "Vendors", go: "approvals", role: "municipality" }] : [], suggestions: pageChips() };
  }
  if (/update complaint progress/i.test(lq) && role === "municipality") {
    return { reply: T.muniComplaintsExplain, actions: sessions.municipality ? [{ label: "Complaints", go: "complaints", role: "municipality" }] : [], suggestions: pageChips() };
  }

  // 4. Notices / Alerts
  if (/notice|alert|news|announcement|सूचना|ಸೂಚನೆ|నోటీసు|அறிவிப்பு|അറിയിപ്പ്/i.test(lq)) {
    const notices = db.prepare("SELECT kind, message FROM notices ORDER BY id DESC LIMIT 4").all();
    return {
      reply: notices.length ? `${T.noticesHead}\n${notices.map((n) => `• [${n.kind}] ${n.message}`).join("\n")}` : T.noNotices,
      actions: [],
      suggestions: pageChips()
    };
  }

  // 5. Location / Directions / Manual Location Picker Q&A
  if (/direction|map|gps|location|route|manual|choose location|set stall|दिशा|रास्ता|स्थान|ದಾರಿ|ಸ್ಥಳ|దారి|స్థానం|வழி|இடம்|വഴി|സ്ഥലം/i.test(lq)) {
    return {
      reply: T.howLocation,
      actions: sessions.customer ? [{ label: "Discover", go: "discover", role: "customer" }] : (sessions.vendor ? [{ label: "My dashboard", go: "dash", role: "vendor" }] : []),
      suggestions: pageChips()
    };
  }

  // 6. Logins / Registration / Forgot ID / Why Login
  if (/login|sign in|register|account|forgot|pin|why.*login|लॉगिन|पंजीकरण|पिन|ಲಾಗಿನ್|ನೋಂದಣಿ|ಪಿನ್|లాగిన్|నమోదు|పిన్|உள்நுழை|பதிவு|ലോഗിൻ|രജിസ്റ്റർ/i.test(lq)) {
    const isVendTopic = role === "vendor" || /vendor|stall|id|shop|विक्रेता|ವ್ಯಾಪಾರಿ|వ్యాపారి|வியாபாரி|വ്യാപാരി/i.test(lq);
    return {
      reply: isVendTopic ? T.howLoginVend : T.howLoginCust,
      actions: isVendTopic
        ? (sessions.vendor ? [{ label: "My dashboard", go: "dash", role: "vendor" }] : [{ label: "Vendor login", go: "login", role: "vendor" }, { label: "Register", go: "register", role: "vendor" }])
        : (sessions.customer ? [{ label: "Discover", go: "discover", role: "customer" }] : [{ label: "Customer login", go: "clogin", role: "customer" }, { label: "Register", go: "cregister", role: "customer" }]),
      suggestions: pageChips()
    };
  }

  // 7. Water / Electricity / Waste timings (live from DB, scoped to user's municipality)
  if (/water|electric|power|waste|garbage|timing|पानी|बिजली|कचरा|समय|ನೀರು|ವಿದ್ಯುತ್|ಕಸ|ಸಮಯ|నీరు|విద్యుత్|చెత్త|సమయ|தண்ணீர்|மின்|கழிவு|நேரம்|വെള്ള|വൈദ്യുതി|മാലിന്യ|സമയം/i.test(lq)) {
    const activeMuni = role === "municipality" && sessions.municipality
      ? String(sessions.municipality.municipality || "Bengaluru (BBMP), Karnataka").trim()
      : role === "vendor" && sessions.vendor
        ? String((db.prepare("SELECT municipality FROM vendors WHERE id = ?").get(sessions.vendor.uid) || {}).municipality || "Bengaluru (BBMP), Karnataka").trim()
        : sessions.customer
          ? String((db.prepare("SELECT municipality FROM customers WHERE id = ?").get(sessions.customer.uid) || {}).municipality || "Bengaluru (BBMP), Karnataka").trim()
          : "Bengaluru (BBMP), Karnataka";
    const isBlr = activeMuni.toLowerCase().includes("bengaluru");
    const defaultAreas = isBlr ? ["Malleshwaram", "Jayanagar", "Basavanagudi", "Shivajinagar", "Indiranagar"] : [];
    const vendAreas = db.prepare("SELECT DISTINCT area FROM vendors WHERE LOWER(TRIM(municipality)) = LOWER(TRIM(?))").all(activeMuni).map((r) => r.area);
    const kind = /electric|power|बिजली|ವಿದ್ಯುತ್|విద్యుత్|மின்|വൈദ്യുതി/i.test(lq) ? "electricity"
      : /waste|garbage|कचरा|ಕಸ|చెత్త|கழிவு|മാലിന്യം/i.test(lq) ? "waste" : "water";
    const tmRows = db.prepare("SELECT area, timing, updated_date FROM utility_timings WHERE kind = ? AND LOWER(TRIM(municipality)) = LOWER(TRIM(?))").all(kind, activeMuni);
    const uniqueAreas = [...new Set([...defaultAreas, ...vendAreas, ...tmRows.map((r) => r.area)].filter(Boolean))];
    const matchedArea = uniqueAreas.find((a) => lq.includes(a.toLowerCase())) || (userArea && uniqueAreas.find((a) => a.toLowerCase().includes(userArea.toLowerCase())));
    const def = { water: "6–8 AM", electricity: "No planned cut", waste: "7:30 AM" };
    const kindLabel = T.utilKind[kind];

    if (matchedArea) {
      const row = tmRows.find((r) => r.area === matchedArea);
      return {
        reply: `${matchedArea} (${kindLabel}): ${row ? row.timing : def[kind]}${row ? ` (${T.updatedWord}: ${row.updated_date})` : ""}`,
        actions: (role === "vendor" && sessions.vendor) || (role === "customer" && sessions.customer)
          ? [{ label: role === "vendor" ? "Water, waste & electricity" : "Water & waste", go: role === "vendor" ? "utilities" : "services", role }]
          : [],
        suggestions: pageChips()
      };
    }
    const list = uniqueAreas.length ? uniqueAreas : [activeMuni.split(",")[0].replace(/\s*\([^)]*\)/, "").trim()];
    const tmByArea = new Map(tmRows.map((r) => [r.area, r.timing]));
    const summary = list.slice(0, 5).map((a) => `• ${a}: ${tmByArea.get(a) || def[kind]}`).join("\n");
    return {
      reply: `${kindLabel} (${activeMuni}):\n${summary}`,
      actions: (role === "vendor" && sessions.vendor) || (role === "customer" && sessions.customer)
        ? [{ label: role === "vendor" ? "Water, waste & electricity" : "Water & waste", go: role === "vendor" ? "utilities" : "services", role }]
        : [],
      suggestions: pageChips()
    };
  }

  // 8. Vendor Visibility Audit / Troubleshooting
  if (role === "vendor" && /audit|visib|grow|score|improve|stall|not showing|missing|ऑडिट|दुकान|ಪರಿಶೀಲನೆ|ಅಂಗಡಿ|ఆడిట్|స్టాల్|ஆய்வு|கடை|ഓഡിറ്റ്|കട/i.test(lq)) {
    if (!sessions.vendor) {
      return { reply: guides.login, actions: [{ label: "Vendor login", go: "login", role: "vendor" }], suggestions: pageChips() };
    }
    const v = db.prepare("SELECT * FROM vendors WHERE id = ?").get(sessions.vendor.uid);
    const prods = db.prepare("SELECT * FROM products WHERE vendor_id = ?").all(v.id);
    const revs = db.prepare("SELECT * FROM reviews WHERE vendor_id = ?").all(v.id);
    const today = new Date().toISOString().slice(0, 10);
    const hok = Boolean(v.hd && v.hv >= today);
    const checks = [
      [Boolean(v.photo), 25, T.auditChecks[0]],
      [Boolean(v.about), 15, T.auditChecks[1]],
      [prods.filter((p) => p.description).length >= 3, 20, T.auditChecks[2]],
      [prods.some((p) => p.photo), 15, T.auditChecks[3]],
      [Boolean(v.open), 10, T.auditChecks[4]],
      [hok, 10, T.auditChecks[5]],
      [revs.every((r) => Boolean(r.reply)), 5, T.auditChecks[6]]
    ];
    const score = checks.filter((c) => c[0]).reduce((s, c) => s + c[1], 0);
    const missing = checks.filter((c) => !c[0]).map((c) => `• ${c[2]} (+${c[1]} ${T.pts})`);
    const visNote = v.st === "rejected"
      ? T.vendorVisibleSusp.replace("{name}", v.name).replace("{id}", v.id)
      : v.open
        ? T.vendorVisibleYes.replace("{name}", v.name).replace("{id}", v.id)
        : T.vendorVisibleClosed.replace("{name}", v.name).replace("{id}", v.id);

    return {
      reply: `${visNote}\n\n${missing.length ? `${T.stallAuditTitle.replace("{name}", v.name).replace("{score}", score)}\n${missing.join("\n")}` : T.stallAuditOk}`,
      actions: [
        { label: "My dashboard", go: "dash", role: "vendor" },
        { label: "Customer visibility", go: "visibility", role: "vendor" }
      ],
      suggestions: pageChips()
    };
  }

  // 9. Municipality Live Briefing
  if (role === "municipality" && /brief|attention|pending|summary|urgent|complaint|vendor|hygiene|रिपोर्ट|शिकायत|ವರದಿ|ದೂರು|నివేదిక|ఫిర్యాదు|அறிக்கை|புகார்|റിപ്പോർട്ട്|പരാതി/i.test(lq)) {
    if (!sessions.municipality) {
      return { reply: guides.dlogin, actions: [{ label: "Department login", go: "dlogin", role: "municipality" }], suggestions: pageChips() };
    }
    const mScope = String(sessions.municipality.municipality || "Bengaluru (BBMP), Karnataka").trim();
    const openTix = db.prepare("SELECT id, cat, area, urgency FROM complaints WHERE status < 3 AND LOWER(TRIM(municipality)) = LOWER(TRIM(?)) ORDER BY created_at DESC").all(mScope);
    const hi = openTix.filter((t) => t.urgency === "High");
    const activeV = db.prepare("SELECT COUNT(*) AS c FROM vendors WHERE st = 'approved' AND LOWER(TRIM(municipality)) = LOWER(TRIM(?))").get(mScope).c;
    const suspV = db.prepare("SELECT COUNT(*) AS c FROM vendors WHERE st = 'rejected' AND LOWER(TRIM(municipality)) = LOWER(TRIM(?))").get(mScope).c;
    const today = new Date().toISOString().slice(0, 10);
    const expHyg = db.prepare("SELECT COUNT(*) AS c FROM vendors WHERE st = 'approved' AND LOWER(TRIM(municipality)) = LOWER(TRIM(?)) AND (hd = '' OR hv < ?)").get(mScope, today).c;

    return {
      reply: `${T.muniBrief}\n• ${T.muniActiveV}: ${activeV} (${suspV} ${T.muniSusp})\n• ${T.muniOpenC}: ${openTix.length} (${hi.length} ${T.muniHigh})\n• ${T.muniHygDue}: ${expHyg}${hi.length ? "\n" + T.muniHighList + ": " + hi.slice(0, 3).map((t) => `#${t.id} (${t.area})`).join(", ") : ""}`,
      actions: [
        { label: "Overview", go: "overview", role: "municipality" },
        { label: "Complaints", go: "complaints", role: "municipality" },
        { label: "Vendors", go: "approvals", role: "municipality" }
      ],
      suggestions: pageChips()
    };
  }

  // 10. Complaints Lookup / Filing
  if (/complain|ticket|issue|problem|शिकायत|ದೂರು|ఫిర్యాదు|புகார்|പരാതി/i.test(lq)) {
    const list = role === "vendor" && sessions.vendor
      ? db.prepare("SELECT id, cat, area, status FROM complaints WHERE vendor_id = ? ORDER BY created_at DESC LIMIT 4").all(sessions.vendor.uid)
      : sessions.customer
        ? db.prepare("SELECT id, cat, area, status FROM complaints WHERE customer_id = ? ORDER BY created_at DESC LIMIT 4").all(sessions.customer.uid)
        : [];
    return {
      reply: list.length
        ? `${T.yourComplaints}\n${list.map((c) => `• #${c.id} (${c.area}) — ${T.cst[c.status]}`).join("\n")}`
        : T.noComplaints,
      actions: role === "vendor" && sessions.vendor
        ? [{ label: "Complaints", go: "complaints", role: "vendor" }]
        : sessions.customer
          ? [{ label: "Complaints", go: "support", role: "customer" }, { label: "Complaint status", go: "about", role: "customer" }]
          : [{ label: "Customer login", go: "clogin", role: "customer" }],
      suggestions: pageChips()
    };
  }

  // 12. Official Schemes / Loans / Licences
  if (/loan|scheme|svanidhi|mudra|eshram|pm-jay|ayushman|licen|ऋण|योजना|लाइसेंस|ಸಾಲ|ಯೋಜನೆ|ಪರವಾನಗಿ|రుణ|లైసెన్స్|పథక|கடன்|உரிமம்|திட்ட|വായ്പ|ലൈസൻസ്|പദ്ധതി/i.test(lq)) {
    const target = /licen|ಪರವಾನಗಿ|लाइसेंस|లైసెన్స్|உரிமம்|ലൈസൻസ്/i.test(lq) ? "licence" : /loan|svanidhi|mudra|ಸಾಲ|ऋण|రుణ|கடன்|വായ്പ/i.test(lq) ? "loans" : "schemes";
    return {
      reply: `${T.schemeDetails}\n\n${guides[`support_v:${target}`]}`,
      actions: sessions.vendor
        ? [{ label: target === "licence" ? "Licences" : target === "loans" ? "Loans" : "Schemes", go: target, role: "vendor" }]
        : [{ label: "Vendor login", go: "login", role: "vendor" }],
      suggestions: pageChips()
    };
  }

  // 13. Smart Live Vendor / Item / Price / Veg Search
  const allVendors = db.prepare("SELECT id, name, cat, area, open, hyg FROM vendors WHERE st = 'approved'").all();
  const prods = db.prepare("SELECT vendor_id, name, price, veg, sold_out FROM products").all();
  const revs = db.prepare("SELECT vendor_id, rating FROM reviews").all();
  const prodByV = new Map();
  for (const p of prods) {
    if (!prodByV.has(p.vendor_id)) prodByV.set(p.vendor_id, []);
    prodByV.get(p.vendor_id).push(p);
  }
  const revByV = new Map();
  for (const r of revs) {
    if (!revByV.has(r.vendor_id)) revByV.set(r.vendor_id, []);
    revByV.get(r.vendor_id).push(r.rating);
  }

  const priceMatch = lq.match(/(?:under|below|less\s+than|max|within|<|₹|rs\.?)\s*(\d{2,4})/);
  const maxPrice = priceMatch ? Number(priceMatch[1]) : 0;
  const nonVegOnly = /\bnon[\s-]?veg\b|मांसाहारी|ಮಾಂಸಾಹಾರಿ/i.test(lq);
  const vegOnly = !nonVegOnly && (/\bveg\b|vegetarian|शाकाहारी|ಸಸ್ಯಾಹಾರಿ/i.test(lq));
  const cheapSort = /cheap|lowest|budget|affordable|कम कीमत|ಕಡಿಮೆ ಬೆಲೆ/i.test(lq);
  const stop = new Set([
    "open", "stall", "stalls", "shop", "shops", "find", "near", "nearby", "show", "what", "where", "which",
    "best", "under", "below", "less", "than", "max", "within", "sell", "does", "price", "cost", "much",
    "have", "list", "menu", "item", "items", "with", "the", "are", "for", "from", "and", "all", "any",
    "veg", "vegetarian", "non", "cheap", "cheapest", "lowest", "budget", "affordable", "rs", "rupees", "inr",
    "me", "tell", "give", "can", "you", "please", "food"
  ]);
  const tokens = lq.split(/[^a-z0-9\u0900-\u0d7f]+/i).filter((w) => w.length >= 2 && !stop.has(w) && !/^\d+$/.test(w));
  const wantOpen = /open|now|available|खुली|खुले|ತೆರೆದ|తెరిచి|திறந்த|തുറന്ന/i.test(lq);

  let scored = allVendors.map((v) => {
    const vp = prodByV.get(v.id) || [];
    const matchedProds = vp.filter((p) => {
      if (p.sold_out) return false;
      if (maxPrice && p.price > maxPrice) return false;
      if (vegOnly && p.veg !== 1) return false;
      if (nonVegOnly && p.veg !== 0) return false;
      if (!tokens.length) return true;
      return tokens.some((tk) => p.name.toLowerCase().includes(tk));
    });
    const vendorHay = `${v.name} ${v.cat} ${v.area}`.toLowerCase();
    const vendorHits = tokens.filter((tk) => vendorHay.includes(tk)).length;
    return { v, vp, matchedProds, score: matchedProds.length * 2 + vendorHits * 3 };
  }).filter((x) => {
    if (wantOpen && !x.v.open) return false;
    if (maxPrice || vegOnly || nonVegOnly) return x.matchedProds.length > 0;
    if (tokens.length) return x.score > 0;
    return true;
  });

  if (cheapSort) {
    scored.sort((a, b) => Math.min(...a.vp.map((p) => p.price), 9999) - Math.min(...b.vp.map((p) => p.price), 9999));
  } else {
    scored.sort((a, b) => b.score - a.score);
  }

  const isSearchIntent = maxPrice > 0 || vegOnly || cheapSort || /open|find|stall|buy|eat|menu|sell|price|food|veg|fruit|flower|cloth|chai|dosa|idli|mango|tomato|onion|rose|jasmine|दुकान|स्टॉल|ಅಂಗಡಿ|ಸ್ಟಾಲ್|స్టాల్|கடை|കട/i.test(lq);
  if (scored.length && (isSearchIntent || tokens.some((tk) => scored[0].score > 0))) {
    const top = scored.slice(0, 4);
    const lines = top.map(({ v, vp, matchedProds }) => {
      const rs = revByV.get(v.id) || [];
      const avgR = rs.length ? (rs.reduce((a, b) => a + b, 0) / rs.length).toFixed(1) : T.newLabel;
      const itemsPreview = (matchedProds.length ? matchedProds : vp).slice(0, 3).map((p) => `${p.name} (Rs.${p.price})`).join(", ");
      return `• ${v.name} (${v.area}) · ★ ${avgR} · ${v.open ? T.open : T.closed}${itemsPreview ? `\n  ${itemsPreview}` : ""}`;
    });
    return {
      reply: `${T.openNow}\n${lines.join("\n")}`,
      actions: sessions.customer ? top.slice(0, 2).map(({ v }) => ({ label: v.name, vendorId: v.id })) : [{ label: "Customer login", go: "clogin", role: "customer" }],
      suggestions: pageChips()
    };
  }

  if (isSearchIntent && !scored.length) {
    return { reply: T.noOpenMatch, actions: [], suggestions: pageChips() };
  }

  const roleLabel = T.roles[role] || T.roles.customer;
  const pageTitle = guideKey.includes(":") ? guideKey.split(":")[1] : view;
  return {
    reply: T.fallback.replace("{role}", roleLabel).replace("{view}", pageTitle) + "\n\n" + (guides[guideKey] || guides.home),
    actions: [],
    suggestions: pageChips()
  };
}
