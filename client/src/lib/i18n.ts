import i18n from 'i18next';
import { initReactI18next, useTranslation as useI18nTranslation } from 'react-i18next';

const resources = {
  en: {
    translation: {
      login: 'Login',
      toggle_language: 'Toggle Language',
      toggle_theme: 'Toggle Theme',
      app: {
        name: 'Jatri',
      },
      actions: {
        share: 'Share',
        search: 'Search',
        pay: 'Pay',
        book: 'Book',
        submit: 'Submit',
        confirm: 'Confirm',
        cancel: 'Cancel',
        edit: 'Edit',
        delete: 'Delete',
        view: 'View',
        save: 'Save',
        apply: 'Apply',
        reset: 'Reset'
      },
      common: {
        hello: 'Hello',
        traveler: 'Traveler',
        menu: 'Menu',
        notifications: 'Notifications'
      },
      search: {
        routesAndStops: 'Search routes, stops...',
        placeholder: 'Search...'
      },
      alerts: {
        routeDisruption: 'Service disruption on Route {{route}} due to {{reason}}.',
        roadConstruction: 'road construction'
      },
      auth: {
        login: 'Login',
        register: 'Register',
        login_or_register: 'Login / Register',
        logout: 'Logout',
        username: 'Username',
        password: 'Password',
        confirm_password: 'Confirm Password',
        email: 'Email',
        full_name: 'Full Name',
        logging_in: 'Logging in...',
        registering: 'Registering...',
      },
      navigation: {
        home: 'Home',
        routes: 'Routes',
        wallet: 'Wallet',
        profile: 'Profile',
        preferences: 'Preferences',
        help: 'Help & Support',
        logout: 'Logout'
      },
      hero: {
        title: 'Your One-Stop Transit Solution for Bangladesh',
        subtitle: 'Book rides, track public transport, and manage payments - all in one app with voice assistance in Bengali and English.',
        cta: 'Join Waitlist',
        secondary_cta: 'Sign In',
      },
      features: {
        title: 'Everything You Need for Seamless Transit',
        navigation: {
          title: 'Smart Navigation',
          description: 'Real-time tracking and intelligent route planning for all transport modes',
        },
        voice: {
          title: 'Voice Assistant',
          description: 'Natural language commands in Bengali and English for hands-free operation',
        },
        payments: {
          title: 'Digital Payments',
          description: 'Seamless integration with BKash, Nagad and other popular payment methods',
        },
        realtime: {
          title: 'Live Updates',
          description: 'Get real-time ETAs and service updates for your journey',
        },
        multimodal: {
          title: 'All Transport Modes',
          description: 'From buses to CNGs, access every transport option in one place',
        },
        language: {
          title: 'Bilingual Support',
          description: 'Full support for both Bengali and English languages',
        }
      },
      waitlist: {
        title: 'Be the First to Experience',
        description: 'Join our waitlist to get early access to Bangladesh\'s unified transit platform with voice-first AI and seamless payments.',
        subtitle: 'Join our waitlist to get early access to Bangladesh\'s unified transit platform',
        join: 'Join the Waitlist',
        joinNow: 'Join the Waitlist Now',
        thankYou: 'Thank You for Joining!',
        confirmation: 'We\'ll notify you when we launch. Be prepared for a revolutionary transit experience.',
        form: {
          name: 'Full Name',
          namePlaceholder: 'Enter your full name',
          email: 'Email Address',
          emailPlaceholder: 'Enter your email address',
          phone: 'Phone Number',
          phonePlaceholder: 'Enter your mobile number',
          language: 'Preferred Language',
          submit: 'Join Waitlist',
          submitting: 'Joining...'
        },
        features: {
          seamless: {
            title: 'Unified Platform',
            description: 'Access all transit options in one place'
          },
          voice: {
            title: 'Voice Assistant',
            description: 'Use natural language in Bengali or English'
          },
          payment: {
            title: 'Easy Payments',
            description: 'Pay with any method you prefer'
          },
          bilingual: {
            title: 'Fully Bilingual',
            description: 'Everything in both Bengali and English'
          }
        },
        success: {
          title: 'Thank you for joining!',
          message: 'We\'ll notify you when we launch.'
        },
        error: {
          title: 'Something went wrong',
          duplicate: 'Email Already Registered',
          duplicateMessage: 'This email is already on our waitlist.'
        }
      },
      routes: {
        title: 'Routes',
        allRoutes: 'All Routes',
        favorites: 'Favorites',
        noRoutesFound: 'No routes found',
        from: 'From',
        to: 'To',
        duration: 'Duration',
        fare: 'Fare',
        waitTime: 'Wait Time'
      },
      route: {
        next_departure: 'পরবর্তী যাত্রা',
        book_now: 'বুক করুন'
      },
      wallet: {
        title: 'Wallet',
        addMoney: 'Add Money',
        balance: 'Balance',
        transactions: 'Transactions',
        paymentMethods: 'Payment Methods',
        defaultCard: 'Default Card',
        addPaymentMethod: 'Add Payment Method'
      },
      profile: {
        title: 'Profile',
        account_settings: 'Account Settings',
        preferences: 'Preferences',
        account_description: 'Manage your account settings',
        preferences_description: 'Customize your app experience',
        appearance_title: 'Appearance',
        notifications_title: 'Notifications',
        language_title: 'Language',
        theme_light: 'Light',
        theme_dark: 'Dark',
        theme_system: 'System',
        notifications_enabled: 'Enabled',
        notifications_disabled: 'Disabled',
        language_en: 'English',
        language_bn: 'বাংলা'
      },
      settings: {
        language: 'Language',
        darkMode: 'Dark Mode',
        notifications: 'Notifications'
      },
      transit_card: {
        balance: 'Card Balance',
        card_number: 'Card Number',
        top_up: 'Top Up',
        amount: 'Amount',
        transactions: 'Transaction History',
        topup: 'Top Up',
        payment: 'Payment',
        top_up_success: 'Top Up Successful',
        top_up_success_description: 'Your balance has been updated.',
        top_up_error: 'Top Up Failed'
      },
      physical_card: {
        order_card: 'Order Physical Card',
        order_title: 'Order Your TransitBD Card',
        order_description: 'Get a physical card delivered to your doorstep. Use it for contactless payments across all supported transport.',
        address: 'Street Address',
        address_placeholder: 'Enter your street address',
        city: 'City',
        city_placeholder: 'Enter your city',
        postal_code: 'Postal Code',
        postal_code_placeholder: 'Enter postal code',
        phone_number: 'Phone Number',
        phone_number_placeholder: 'Enter your phone number',
        submit_order: 'Place Order',
        order_success: 'Order Placed Successfully',
        order_success_description: 'Your physical card will be delivered within 3-5 business days.',
        order_error: 'Failed to Place Order',
        orders: 'My Card Orders',
        order_status: {
          PENDING: 'Processing',
          SHIPPED: 'Shipped',
          DELIVERED: 'Delivered'
        }
      },
      dashboard: {
        view_transit_card: 'View Transit Card',
        find_nearest: 'Find Nearest Stop'
      },
      voice_assistant: {
        title: 'Voice Assistant',
        start_listening: 'Start listening',
        stop_listening: 'Stop listening',
        response: 'Assistant says',
        error: 'Voice Recognition Error',
        processing_failed: 'Failed to process your voice command',
        not_supported: 'Not Supported',
        browser_no_support: 'Your browser does not support voice recognition',
        permission_error: 'Permission Required',
        microphone_access: 'Please allow microphone access to use voice commands',
        login_required: 'Login Required',
        please_login: 'Please log in to use the voice assistant'
      },
      map: {
        liveMap: 'Live Map',
        arView: 'AR View',
        transportModes: 'Transport Modes',
        loading: 'Loading map...',
        error: 'Error loading map'
      }
    }
  },
  bn: {
    translation: {
      login: 'লগইন',
      toggle_language: 'ভাষা পরিবর্তন করুন',
      toggle_theme: 'থিম পরিবর্তন করুন',
      app: {
        name: 'যাত্রী',
      },
      actions: {
        share: 'শেয়ার করুন',
        search: 'অনুসন্ধান করুন',
        pay: 'পেমেন্ট করুন',
        book: 'বুক করুন',
        submit: 'জমা দিন',
        confirm: 'নিশ্চিত করুন',
        cancel: 'বাতিল করুন',
        edit: 'সম্পাদনা করুন',
        delete: 'মুছে ফেলুন',
        view: 'দেখুন',
        save: 'সংরক্ষণ করুন',
        apply: 'প্রয়োগ করুন',
        reset: 'রিসেট করুন'
      },
      common: {
        hello: 'হ্যালো',
        traveler: 'যাত্রী',
        menu: 'মেনু',
        notifications: 'নোটিফিকেশন'
      },
      search: {
        routesAndStops: 'রুট, স্টপসমূহ খুঁজুন...',
        placeholder: 'অনুসন্ধান করুন...'
      },
      alerts: {
        routeDisruption: 'রুট {{route}}-এ সেবা বিঘ্নিত হয়েছে {{reason}} কারণে।',
        roadConstruction: 'রাস্তা নির্মাণ কাজ'
      },
      auth: {
        login: 'লগইন',
        register: 'নিবন্ধন',
        login_or_register: 'লগইন / নিবন্ধন',
        logout: 'লগআউট',
        username: 'ব্যবহারকারীর নাম',
        password: 'পাসওয়ার্ড',
        confirm_password: 'পাসওয়ার্ড নিশ্চিত করুন',
        email: 'ইমেইল',
        full_name: 'পুরো নাম',
        logging_in: 'লগইন হচ্ছে...',
        registering: 'নিবন্ধন হচ্ছে...',
      },
      navigation: {
        home: 'হোম',
        routes: 'রুট',
        wallet: 'ওয়ালেট',
        profile: 'প্রোফাইল',
        preferences: 'পছন্দসমূহ',
        help: 'সাহায্য',
        logout: 'লগআউট'
      },
      hero: {
        title: 'বাংলাদেশের জন্য সম্পূর্ণ পরিবহন সমাধান',
        subtitle: 'রাইড বুক করুন, পাবলিক ট্রান্সপোর্ট ট্র্যাক করুন, এবং পেমেন্ট করুন - সবকিছু একটি অ্যাপে ভয়েস সহায়তার সাথে।',
        cta: 'অপেক্ষমান তালিকায় যোগ দিন',
        secondary_cta: 'সাইন ইন',
      },
      features: {
        title: 'নিরবচ্ছিন্ন যাতায়াতের জন্য সব কিছু',
        navigation: {
          title: 'স্মার্ট নেভিগেশন',
          description: 'সব ধরনের পরিবহনের জন্য রিয়েল-টাইম ট্র্যাকিং এবং বুদ্ধিমান রুট প্ল্যানিং',
        },
        voice: {
          title: 'ভয়েস অ্যাসিস্ট্যান্ট',
          description: 'বাংলা এবং ইংরেজিতে প্রাকৃতিক ভাষায় কমান্ড',
        },
        payments: {
          title: 'ডিজিটাল পেমেন্ট',
          description: 'বিকাশ, নগদ এবং অন্যান্য জনপ্রিয় পেমেন্ট পদ্ধতির সাথে সহজ ইন্টিগ্রেশন',
        },
        realtime: {
          title: 'লাইভ আপডেট',
          description: 'আপনার যাত্রার জন্য রিয়েল-টাইম ইটিএ এবং সার্ভিস আপডেট পান',
        },
        multimodal: {
          title: 'সব ধরনের পরিবহন',
          description: 'বাস থেকে সিএনজি, সব ধরনের পরিবহন একই জায়গায়',
        },
        language: {
          title: 'দ্বিভাষিক সমর্থন',
          description: 'বাংলা এবং ইংরেজি উভয় ভাষার পূর্ণ সমর্থন',
        }
      },
      waitlist: {
        title: 'প্রথম অভিজ্ঞতা নিন',
        description: 'বাংলাদেশের একীভূত পরিবহন প্ল্যাটফর্মে প্রাথমিক অ্যাক্সেস পেতে আমাদের অপেক্ষমান তালিকায় যোগ দিন - ভয়েস-ফার্স্ট এআই এবং সহজ পেমেন্ট সহ।',
        subtitle: 'বাংলাদেশের একীভূত পরিবহন প্ল্যাটফর্মে প্রাথমিক অ্যাক্সেস পেতে আমাদের অপেক্ষমান তালিকায় যোগ দিন',
        join: 'অপেক্ষমান তালিকায় যোগ দিন',
        joinNow: 'এখনই অপেক্ষমান তালিকায় যোগ দিন',
        thankYou: 'যোগ দেওয়ার জন্য আপনাকে ধন্যবাদ!',
        confirmation: 'আমরা লঞ্চ করলে আপনাকে জানাবো। একটি বিপ্লবী ট্রানজিট অভিজ্ঞতার জন্য প্রস্তুত থাকুন।',
        form: {
          name: 'পুরো নাম',
          namePlaceholder: 'আপনার পুরো নাম লিখুন',
          email: 'ইমেইল ঠিকানা',
          emailPlaceholder: 'আপনার ইমেইল ঠিকানা লিখুন',
          phone: 'ফোন নম্বর',
          phonePlaceholder: 'আপনার মোবাইল নম্বর লিখুন',
          language: 'পছন্দের ভাষা',
          submit: 'অপেক্ষমান তালিকায় যোগ দিন',
          submitting: 'যোগ দেওয়া হচ্ছে...'
        },
        features: {
          seamless: {
            title: 'একীভূত প্ল্যাটফর্ম',
            description: 'সব পরিবহন বিকল্প একটি জায়গায়'
          },
          voice: {
            title: 'ভয়েস সহকারী',
            description: 'বাংলা বা ইংরেজিতে স্বাভাবিক ভাষা ব্যবহার করুন'
          },
          payment: {
            title: 'সহজ পেমেন্ট',
            description: 'আপনার পছন্দের যেকোনো পদ্ধতিতে অর্থ প্রদান করুন'
          },
          bilingual: {
            title: 'সম্পূর্ণ দ্বিভাষিক',
            description: 'সবকিছু বাংলা এবং ইংরেজি উভয় ভাষায়'
          }
        },
        success: {
          title: 'যোগ দেওয়ার জন্য ধন্যবাদ!',
          message: 'আমরা লঞ্চ করলে আপনাকে জানাবো।'
        },
        error: {
          title: 'কিছু ভুল হয়েছে',
          duplicate: 'ইমেইল ইতিমধ্যে নিবন্ধিত',
          duplicateMessage: 'এই ইমেইল ইতিমধ্যে আমাদের অপেক্ষমান তালিকায় আছে।'
        }
      },
      routes: {
        title: 'রুট',
        allRoutes: 'সব রুট',
        favorites: 'প্রিয় রুট',
        noRoutesFound: 'কোন রুট পাওয়া যায়নি',
        from: 'থেকে',
        to: 'পর্যন্ত',
        duration: 'সময়কাল',
        fare: 'ভাড়া',
        waitTime: 'অপেক্ষার সময়'
      },
      wallet: {
        title: 'ওয়ালেট',
        addMoney: 'টাকা যোগ করুন',
        balance: 'ব্যালেন্স',
        transactions: 'লেনদেন',
        paymentMethods: 'পেমেন্ট পদ্ধতি',
        defaultCard: 'ডিফল্ট কার্ড',
        addPaymentMethod: 'পেমেন্ট পদ্ধতি যোগ করুন'
      },
      profile: {
        title: 'প্রোফাইল',
        account_settings: 'একাউন্ট সেটিংস',
        preferences: 'পছন্দসমূহ',
        account_description: 'আপনার একাউন্ট সেটিংস পরিচালনা করুন',
        preferences_description: 'আপনার অ্যাপ অভিজ্ঞতা কাস্টমাইজ করুন',
        appearance_title: 'চেহারা',
        notifications_title: 'নোটিফিকেশন',
        language_title: 'ভাষা',
        theme_light: 'লাইট',
        theme_dark: 'ডার্ক',
        theme_system: 'সিস্টেম',
        notifications_enabled: 'সক্রিয়',
        notifications_disabled: 'নিষ্ক্রিয়',
        language_en: 'ইংরেজি',
        language_bn: 'বাংলা'
      },
      settings: {
        language: 'ভাষা',
        darkMode: 'ডার্ক মোড',
        notifications: 'নোটিফিকেশন'
      },
      transit_card: {
        balance: 'কার্ড ব্যালেন্স',
        card_number: 'কার্ড নম্বর',
        top_up: 'টপ আপ',
        amount: 'পরিমাণ',
        transactions: 'লেনদেনের ইতিহাস',
        topup: 'টপ আপ',
        payment: 'পেমেন্ট',
        top_up_success: 'টপ আপ সফল হয়েছে',
        top_up_success_description: 'আপনার ব্যালেন্স আপডেট করা হয়েছে।',
        top_up_error: 'টপ আপ ব্যর্থ হয়েছে'
      },
      physical_card: {
        order_card: 'ফিজিক্যাল কার্ড অর্ডার করুন',
        order_title: 'আপনার ট্রানজিটবিডি কার্ড অর্ডার করুন',
        order_description: 'আপনার দরজায় একটি ফিজিক্যাল কার্ড পেতে অর্ডার করুন। সমস্ত সমর্থিত পরিবহনে কন্টাক্টলেস পেমেন্টের জন্য ব্যবহার করুন।',
        address: 'ঠিকানা',
        address_placeholder: 'আপনার ঠিকানা লিখুন',
        city: 'শহর',
        city_placeholder: 'আপনার শহরের নাম লিখুন',
        postal_code: 'পোস্টাল কোড',
        postal_code_placeholder: 'পোস্টাল কোড লিখুন',
        phone_number: 'ফোন নম্বর',
        phone_number_placeholder: 'আপনার ফোন নম্বর লিখুন',
        submit_order: 'অর্ডার করুন',
        order_success: 'অর্ডার সফল হয়েছে',
        order_success_description: '৩-৫ কার্যদিবসের মধ্যে আপনার ফিজিক্যাল কার্ড পৌঁছে দেওয়া হবে।',
        order_error: 'অর্ডার ব্যর্থ হয়েছে',
        orders: 'আমার কার্ড অর্ডার',
        order_status: {
          PENDING: 'প্রক্রিয়াধীন',
          SHIPPED: 'প্রেরিত',
          DELIVERED: 'পৌঁছে দেওয়া হয়েছে'
        }
      },
      dashboard: {
        view_transit_card: 'ট্রানজিট কার্ড দেখুন',
        find_nearest: 'নিকটবর্তী স্টপ খুঁজুন'
      },
      voice_assistant: {
        title: 'ভয়েস সহকারী',
        start_listening: 'শোনা শুরু করুন',
        stop_listening: 'শোনা বন্ধ করুন',
        response: 'সহকারী বলছে',
        error: 'ভয়েস রিকগনিশন ত্রুটি',
        processing_failed: 'আপনার ভয়েস কমান্ড প্রক্রিয়া করতে ব্যর্থ হয়েছে',
        not_supported: 'সমর্থিত নয়',
        browser_no_support: 'আপনার ব্রাউজার ভয়েস রিকগনিশন সমর্থন করে না',
        permission_error: 'অনুমতি প্রয়োজন',
        microphone_access: 'ভয়েস কমান্ড ব্যবহার করতে মাইক্রোফোন অ্যাক্সেসের অনুমতি দিন',
        login_required: 'লগইন প্রয়োজন',
        please_login: 'ভয়েস সহকারী ব্যবহার করতে লগইন করুন'
      },
      map: {
        liveMap: 'লাইভ মানচিত্র',
        arView: 'এআর ভিউ',
        transportModes: 'পরিবহন মাধ্যম',
        loading: 'মানচিত্র লোড হচ্ছে...',
        error: 'মানচিত্র লোড করতে ত্রুটি'
      }
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'en',
    interpolation: {
      escapeValue: false,
    },
    fallbackLng: 'en',
    debug: false,
    returnNull: false,
    returnEmptyString: false,
    keySeparator: '.',
    nsSeparator: ':',
  });

export const useTranslation = useI18nTranslation;
export default i18n;