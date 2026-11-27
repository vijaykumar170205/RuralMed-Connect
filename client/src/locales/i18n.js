import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  en: {
    translation: {
      appName: 'RuralMed Connect',
      tagline: 'Connecting Healthcare. Delivering Medicines. Empowering Rural Communities.',
      nav: {
        medicines: 'Find Medicines',
        pharmacies: 'Pharmacy Locator',
        requests: 'Medicine Requests',
        prescriptions: 'Prescriptions',
        orders: 'My Orders',
        shortages: 'Shortage Heatmap',
        dashboard: 'Dashboard',
        login: 'Sign In',
        register: 'Join Network',
        logout: 'Log Out',
      },
      roles: {
        patient: 'Patient',
        doctor: 'Doctor',
        pharmacy: 'Pharmacy',
        delivery: 'Delivery Partner',
        supplier: 'Medicine Supplier',
        admin: 'Health Administrator',
      },
      status: {
        instock: 'In Stock',
        lowstock: 'Low Stock',
        outofstock: 'Out of Stock',
        verified: 'Verified',
        pending: 'Pending Verification',
      },
      actions: {
        search: 'Search Medicines',
        requestMedicine: 'Request Medicine',
        viewDetails: 'View Details',
        callPharmacy: 'Call Pharmacy',
        sendMessage: 'Send Message',
        addToOrder: 'Order Now',
        verifyRx: 'Verify Prescription QR',
        reportShortage: 'Report Shortage',
      },
      common: {
        village: 'Village',
        district: 'District',
        pin: 'PIN Code',
        distance: 'Distance',
        price: 'Price',
        quantity: 'Quantity',
        offlineNotice: 'You are currently offline. Requests will be saved locally and submitted automatically once connectivity restores.',
        lowDataMode: 'Low Data Mode Active',
      }
    }
  },
  hi: {
    translation: {
      appName: 'रूरलमेड कनेक्ट',
      tagline: 'स्वास्थ्य सेवा जोड़ना। दवाएं पहुंचाना। ग्रामीण समुदायों को सशक्त बनाना।',
      nav: {
        medicines: 'दवाइयां खोजें',
        pharmacies: 'पास की फार्मेसी',
        requests: 'दवा अनुरोध',
        prescriptions: 'पर्चे (प्रिस्क्रिप्शन)',
        orders: 'मेरे ऑर्डर',
        shortages: 'दवा की कमी मैप',
        dashboard: 'डैशबोर्ड',
        login: 'लॉग इन करें',
        register: 'रजिस्टर करें',
        logout: 'लॉग आउट',
      },
      roles: {
        patient: 'मरीज (Patient)',
        doctor: 'डॉक्टर (Doctor)',
        pharmacy: 'फार्मेसी (Pharmacy)',
        delivery: 'डिलीवरी पार्टनर',
        supplier: 'थोक दवा आपूर्तिकर्ता',
        admin: 'प्रशासक (Admin)',
      },
      status: {
        instock: 'उपलब्ध (In Stock)',
        lowstock: 'कम स्टॉक (Low Stock)',
        outofstock: 'स्टॉक समाप्त (Out of Stock)',
        verified: 'सत्यापित (Verified)',
        pending: 'सत्यापन लंबित',
      },
      actions: {
        search: 'दवा खोजें',
        requestMedicine: 'दवा का अनुरोध करें',
        viewDetails: 'विवरण देखें',
        callPharmacy: 'फार्मेसी को कॉल करें',
        sendMessage: 'संदेश भेजें',
        addToOrder: 'अभी ऑर्डर करें',
        verifyRx: 'QR सत्यापित करें',
        reportShortage: 'दवा की कमी दर्ज करें',
      },
      common: {
        village: 'गाँव',
        district: 'जिला',
        pin: 'पिन कोड',
        distance: 'दूरी',
        price: 'कीमत',
        quantity: 'मात्रा',
        offlineNotice: 'आप अभी ऑफ़लाइन हैं। आपके अनुरोध स्थानीय रूप से सहेजे जाएंगे और इंटरनेट आने पर स्वचालित रूप से जमा हो जाएंगे।',
        lowDataMode: 'कम डेटा मोड सक्रिय',
      }
    }
  },
  or: {
    translation: {
      appName: 'ରୁରାଲମେଡ କନେକ୍ଟ',
      tagline: 'ସ୍ୱାସ୍ଥ୍ୟସେବା ସଂଯୋଗ। ଔଷଧ ବିତରଣ। ଗ୍ରାମାଞ୍ଚଳ ସଶକ୍ତିକରଣ।',
      nav: {
        medicines: 'ଔଷଧ ଖୋଜନ୍ତୁ',
        pharmacies: 'ନିକଟସ୍ଥ ଔଷଧ ଦୋକାନ',
        requests: 'ଔଷଧ ଅନୁରୋଧ',
        prescriptions: 'ପ୍ରେସକ୍ରିପସନ',
        orders: 'ମୋର ଅର୍ଡର',
        shortages: 'ଔଷଧ ଅଭାବ ମାନଚିତ୍ର',
        dashboard: 'ଡ୍ୟାସବୋର୍ଡ',
        login: 'ଲଗଇନ',
        register: 'ପଞ୍ଜିକରଣ',
        logout: 'ଲଗଆଉଟ',
      },
      roles: {
        patient: 'ରୋଗୀ (Patient)',
        doctor: 'ଡାକ୍ତର (Doctor)',
        pharmacy: 'ଔଷଧାଳୟ (Pharmacy)',
        delivery: 'ଡେଲିଭରୀ ପାର୍ଟନର',
        supplier: 'ହୋଲସେଲ ଯୋଗାଣକାରୀ',
        admin: 'ପ୍ରଶାସକ (Admin)',
      },
      status: {
        instock: 'ଉପଲବ୍ଧ (In Stock)',
        lowstock: 'କମ ଷ୍ଟକ (Low Stock)',
        outofstock: 'ଶେଷ ହୋଇଯାଇଛି (Out of Stock)',
        verified: 'ଯାଞ୍ଚ ହୋଇଛି (Verified)',
        pending: 'ଯାଞ୍ଚ ଅପେକ୍ଷା',
      },
      actions: {
        search: 'ଔଷଧ ଖୋଜନ୍ତୁ',
        requestMedicine: 'ଔଷଧ ପାଇଁ ଅନୁରୋଧ',
        viewDetails: 'ବିବରଣୀ ଦେଖନ୍ତୁ',
        callPharmacy: 'ଦୋକାନକୁ କଲ କରନ୍ତୁ',
        sendMessage: 'ମେସେଜ ପଠାନ୍ତୁ',
        addToOrder: 'ଅର୍ଡର କରନ୍ତୁ',
        verifyRx: 'QR ଯାଞ୍ଚ କରନ୍ତୁ',
        reportShortage: 'ଅଭାବ ରିପୋର୍ଟ କରନ୍ତୁ',
      },
      common: {
        village: 'ଗ୍ରାମ',
        district: 'ଜିଲ୍ଲା',
        pin: 'ପିନ କୋଡ',
        distance: 'ଦୂରତା',
        price: 'ମୂଲ୍ୟ',
        quantity: 'ପରିମାଣ',
        offlineNotice: 'ଆପଣ ବର୍ତ୍ତମାନ ଅଫଲାଇନ ଅଛନ୍ତି। ଅନୁରୋଧ ଗୁଡିକ ଫୋନରେ ସୁରକ୍ଷିତ ରହିବ ଏବଂ ନେଟୱର୍କ ଆସିବା କ୍ଷଣି ସର୍ଭରକୁ ଯିବ।',
        lowDataMode: 'କମ ଡାଟା ମୋଡ ଚାଲୁଅଛି',
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: localStorage.getItem('ruralmed_lang') || 'en',
    fallbackLng: 'en',
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
