// questionnaire-engine.js
class QuestionnaireEngine {
    // One full loop of the loader GIF, summed from its 150 frame delays.
    // Re-measure if the GIF in loader-overlay.liquid is ever swapped.
    static GIF_LOOP_MS = 5010;

    // DPDP notice + consent, shown as a tickbox in the language popup and on the
    // welcome screen (whichever the visitor reaches first). Bump CONSENT_VERSION
    // whenever the wording changes: each record stores the version it agreed to.
    // Draft wording until the lawyer approves the privacy policy.
    static CONSENT_VERSION = '2026-12-29';
    static CONSENT_TEXT = {
        en: 'I agree that sehatUP may save my answers as I go (even if I do not finish), that its doctors and care team may use them to advise me, and that sehatUP may contact me by call or WhatsApp. I&nbsp;am&nbsp;18&nbsp;or&nbsp;older. <a href="/policies/privacy-policy" target="_blank" rel="noopener">Privacy Policy</a>',
        hi: 'मैं सहमत हूँ कि sehatUP मेरे जवाब भरते समय सेव कर सकता है (भले ही मैं पूरा न करूँ), उसके डॉक्टर और केयर टीम मुझे सलाह देने के लिए इनका उपयोग कर सकते हैं, और sehatUP मुझसे कॉल या WhatsApp पर संपर्क कर सकता है। मेरी उम्र 18 वर्ष या उससे अधिक है। <a href="/policies/privacy-policy" target="_blank" rel="noopener">प्राइवेसी पॉलिसी</a>'
    };

    constructor(config) {
        this.config = config;
        this.version = "3.7.0"; // Loader-stuck fixes: finishQuestionnaire watchdog, persistData await, modal-await, switchForm lang fix
        this.db = window.db;
        console.log("ENGINE VERSION 3.7.0 LOADED");


        if (!this.db) {
            console.error('Firebase DB (window.db) is not initialized.');
            return;
        }

        const isMensWellnessQuiz = this.config.id === 'mens-wellness';
        const stepTwoLabel = document.getElementById('health-metrics-form') ? 'About You & Metrics' : 'About You';

        let initialProgressConfig = [{
            id: 'about-you',
            label: this.config.progressSteps?.find(p => p.key === 'about-you')?.label || 'About You',
            step: 2,
            displayStep: 1,
            key: 'userInfo',
            type: 'form'
        },];

        if (this.config.progressSteps && this.config.progressSteps.length > 0) {
            const staticSteps = this.config.progressSteps.filter(p => p.step > 2);
            let displayOffset = initialProgressConfig.length;

            staticSteps.forEach((s) => {
                initialProgressConfig.push({
                    id: s.key,
                    label: s.label,
                    step: s.step,
                    displayStep: s.step - 2,
                    key: s.key,
                    type: 'single-select'
                });
            });
        }

        this.progressConfig = [
            ...initialProgressConfig,
            ...this.config.questionGroups.map((g, index) => {
                // Underscores AND camelCase: womens-weight uses weightLoss where
                // mens-weight uses weight_loss, and only the latter used to read right.
                const label = g.label || (g.key.charAt(0).toUpperCase() + g.key.slice(1))
                    .replace(/_/g, ' ')
                    .replace(/([a-z])([A-Z])/g, '$1 $2');
                return {
                    id: g.key,
                    label: label,
                    sourceLabel: label,
                    step: g.step,
                    key: g.key,
                    totalQuestions: g.questions.length || 0,
                };
            })
        ];

        // Numbered by position, not derived from the internal `step` value. The old
        // "g.step - offset" produced 1, 3, 4, 5, 6 for a five-step quiz: it skipped 2
        // and finished on a number larger than the number of steps.
        this.progressConfig.forEach((p, i) => { p.displayStep = i + 1; });

        this.state = {
            currentStep: 1,
            userInfo: {},
            allAnswers: { concern: [] },
            healthScore: 0,
            reportDate: null,
            results: {},
            healthMetrics: {
                height: null,
                currentWeight: null,
                targetWeight: null,
                bmi: null,
            },
            partialDocId: null,
            finalDocId: null,
            recommendedProducts: [],
        };

        this.config.questionGroups.forEach((group) => {
            this.state.allAnswers[group.key] = this.state.allAnswers[group.key] || [];
        });

        this.otpExpiresAt = 0;

        // Localization Support
        // Remembered per questionnaire, so someone who picks Hindi on the men's quiz
        // is not asked again when they open it tomorrow. Falls back to English when
        // nothing is stored, or when storage is unavailable (private mode).
        this.currentLanguage = this.readStoredLang();
        this.uiTranslations = {
            'en': {
                'risks-title': "Potential Health Risks If Ignored",
                'extra-off-title': "Get Extra Off Your Order!",
                'detailed-report-title': "Get Your Detailed HealthScore 360 Report",
                'results-6-months': "Start Seeing Results In 6 Months",
                'btn-copy': "Copy",
                'welcome-point-1': "Takes just a few minutes",
                'welcome-point-2': "100% private and secure",
                'welcome-point-3': "You must be 18 or older to participate",
                'consent-label': QuestionnaireEngine.CONSENT_TEXT.en,
                'consent-error': "Please tick this box to continue.",
                'btn-start': "Start Questionnaire",
                'btn-prev-report': "Show Previous Report",
                'personal-info-title': "Tell us a bit about yourself to personalize your experience.",
                'label-name': "Enter Your Full Name:",
                'label-dob': "Enter Your Date of Birth:",
                'label-phone': "Enter Your Phone Number:",
                'btn-prev': "Previous",
                'btn-next': "Next",
                'btn-submit': "Submit",
                'about-you': "About You",
                'challenge': "Challenge",
                'questions': "Questions",
                'lifestyle': "Lifestyle",
                'great-job': "Great Job!",
                'thank-you-msg': "Thank you for completing the assessment.<br>We are now generating your personalized report.",
                'placeholder-name': "Your name",
                'placeholder-phone': "Phone",
                'btn-back-to-quiz': "Back to Questionnaire",
                'report-title': "Assessment Report",
                'label-report-date': "Date:",
                'label-patient-name': "Patient Name",
                'label-primary-concern': "Primary Concern",
                'label-category': "Category",
                'label-future-risk-title': "Future Risk (If Not Treated)",
                'btn-whatsapp-report': "Get My Report on WhatsApp",
                'timeline-title': "Condition-Based Progress Timeline",
                'included-plan-title': "What's included in your Plan",
                'expert-doctor-support': "Expert Doctor Support",
                'doctor-support-banner': "24x7 Expert Doctor Support",
                'ayurvedic-medicine': "Ayurvedic Medicine",
                'custom-diet-exercise': "Custom Diet & Exercise",
                'recommended-treatment': "Recommended Treatment",
                'label-total-amount': "Total Amount:",
                'label-gst-included': "(GST included)",
                'btn-buy-now': "Buy Now",
                'critical-risk': "Critical Risk",
                'high-risk': "High Risk",
                'moderate-risk': "Moderate Risk",
                'low-risk': "Low Risk",
                'currency-symbol': "Rs.",
                'timeline-goal': 'Start Seeing Results In <span class="highlight-text">6 Months</span>',
                'redirecting': "Redirecting...",
                'calculating-health-report': "Calculating your personalized health report... 😊",
                'wait-moment': "Please wait a moment while we analyze your responses.",
                'reviews-title': "Customer Reviews",
                'otp-title-1': "Secure Your Report",
                'otp-msg-1': "Enter your phone number to receive your personalized health report via WhatsApp.",
                'otp-placeholder-phone': "Enter 10-digit phone number",
                'otp-btn-send': "Send Verification Code",
                'otp-title-2': "Verify Your Number",
                'otp-msg-2': "We've sent a 6-digit verification code to your phone.",
                'otp-resend-text': "Didn't receive the code?",
                'otp-resend-link': "Resend Code",
                'otp-btn-verify': "Verify & Access Report",
                'phone-warning': "Phone number must be exactly 10 digits.",
                'verifying': "Verifying...",
                'label-age': "Age",
                'label-report-date-row': "Report Date",
                'label-step': "STEP",
                'risk-intro': "If left untreated, these conditions may gradually impact your health and wellbeing.",
                'early-treatment': "Early treatment can significantly improve outcomes through lifestyle correction, medication, and guided therapy.",
                'cta-360-desc': "Receive your comprehensive 360° health analysis and personalized recovery roadmap directly on WhatsApp.",
                'trust-private': "Private &amp; Confidential",
                'trust-experts': "Reviewed by Experts",
                'trust-time': "Takes &lt; 2 mins",
                'treatment-inclusions-title': "Your Treatment Inclusions",
                'incl-doctor': "Expert Doctor Consultation",
                'incl-kit': "Personalized Integrated Kit",
                'incl-diet': "Custom Diet &amp; Lifestyle Plan",
                'label-subtotal': "Subtotal (MRP):",
                'label-product-discount': "Product Discount:",
                'coupon-note': 'Use coupon <strong style="color: #4f46e5;">SEHAT10</strong> and get <strong>10% extra off</strong> on your first order',
                'ugc-verified': "Verified",
                'ugc-alt': "Customer Review",
                'off-label': "OFF",
                'step-of': "Step",
                // Leave-the-quiz reminder (showExitPrompt). Tagline = exit-head (red, shared)
                // + exit-rest (per quiz, in each config's uiStrings).
                'exit-title-many': "{n} steps to your report",
                'exit-title-one': "1 step to your report",
                'exit-head': "This is the reason",
                'exit-stay': "Continue my assessment",
                'exit-leave': "Leave anyway"
            },
'hi': {
                'risks-title': "अनदेखा करने पर संभावित स्वास्थ्य जोखिम",
                'extra-off-title': "अपने ऑर्डर पर अतिरिक्त छूट पाएं!",
                'detailed-report-title': "अपनी विस्तृत HealthScore 360 रिपोर्ट पाएं",
                'results-6-months': "6 महीने में परिणाम दिखना शुरू",
                'btn-copy': "कॉपी करें",
                'welcome-point-1': "इसमें केवल कुछ मिनट लगते हैं",
                'welcome-point-2': "100% निजी और सुरक्षित",
                'welcome-point-3': "भाग लेने के लिए आपकी आयु 18 वर्ष या उससे अधिक होनी चाहिए",
                'consent-label': QuestionnaireEngine.CONSENT_TEXT.hi,
                'consent-error': "आगे बढ़ने के लिए कृपया इस बॉक्स पर टिक करें।",
                'btn-start': "प्रश्नावली शुरू करें",
                'btn-prev-report': "पिछली रिपोर्ट दिखाएं",
                'personal-info-title': "अपने अनुभव को व्यक्तिगत बनाने के लिए हमें अपने बारे में थोड़ा बताएं।",
                'label-name': "अपना पूरा नाम दर्ज करें:",
                'label-dob': "अपनी जन्म तिथि दर्ज करें:",
                'label-phone': "अपना फोन नंबर दर्ज करें:",
                'btn-prev': "पिछला",
                'btn-next': "अगला",
                'btn-submit': "सबमिट करें",
                'about-you': "आपके बारे में",
                'challenge': "चुनौती",
                'questions': "प्रश्न",
                'lifestyle': "जीवनशैली",
                'great-job': "बहुत बढ़िया!",
                'thank-you-msg': "प्रश्नावली को पूरा करने के लिए धन्यवाद।<br>हम अब आपकी व्यक्तिगत रिपोर्ट तैयार कर रहे हैं।",
                'placeholder-name': "आपका नाम",
                'placeholder-phone': "फ़ोन नंबर",
                'btn-back-to-quiz': "प्रश्नावली पर वापस जाएँ",
                'report-title': "आकलन रिपोर्ट",
                'label-report-date': "दिनांक:",
                'label-patient-name': "रोगी का नाम",
                'label-primary-concern': "मुख्य चिंता",
                'label-category': "श्रेणी",
                'label-future-risk-title': "भविष्य का जोखिम (यदि उपचार न किया गया)",
                'btn-whatsapp-report': "व्हाट्सएप पर मेरी रिपोर्ट प्राप्त करें",
                'timeline-title': "स्थिति-आधारित प्रगति समयरेखा",
                'included-plan-title': "आपके प्लान में क्या शामिल है",
                'expert-doctor-support': "विशेषज्ञ डॉक्टर सहायता",
                'doctor-support-banner': "24x7 विशेषज्ञ डॉक्टर सहायता",
                'ayurvedic-medicine': "आयुर्वेदिक दवा",
                'custom-diet-exercise': "कस्टम डाइट और व्यायाम",
                'recommended-treatment': "अनुशंसित उपचार",
                'label-total-amount': "कुल राशि:",
                'label-gst-included': "(GST शामिल)",
                'btn-buy-now': "अभी खरीदें",
                'critical-risk': "गंभीर जोखिम",
                'high-risk': "उच्च जोखिम",
                'moderate-risk': "मध्यम जोखिम",
                'low-risk': "कम जोखिम",
                'currency-symbol': "रु.",
                'timeline-goal': '<span class="highlight-text">6 महीनों</span> में परिणाम देखना शुरू करें',
                'redirecting': "अनुप्रेषण (Redirecting)...",
                'calculating-health-report': "आपकी व्यक्तिगत स्वास्थ्य रिपोर्ट तैयार की जा रही है... 😊",
                'wait-moment': "कृपया कुछ समय प्रतीक्षा करें जब हम आपके उत्तरों का विश्लेषण कर रहे हैं।",
                'reviews-title': "ग्राहकों की समीक्षा",
                'otp-title-1': "अपनी रिपोर्ट सुरक्षित करें",
                'otp-msg-1': "व्हाट्सएप के माध्यम से अपनी व्यक्तिगत स्वास्थ्य रिपोर्ट प्राप्त करने के लिए अपना फोन नंबर दर्ज करें।",
                'otp-placeholder-phone': "10-अंकीय फोन नंबर दर्ज करें",
                'otp-btn-send': "सत्यापन कोड भेजें",
                'otp-title-2': "अपना नंबर सत्यापित करें",
                'otp-msg-2': "हमने आपके फोन पर 6-अंकीय सत्यापन कोड भेजा है।",
                'otp-resend-text': "कोड प्राप्त नहीं हुआ?",
                'otp-resend-link': "कोड पुन: भेजें",
                'otp-btn-verify': "सत्यापित करें और रिपोर्ट देखें",
                'phone-warning': "फोन नंबर बिल्कुल 10 अंकों का होना चाहिए।",
                'verifying': "सत्यापित किया जा रहा है...",
                'label-age': "आयु",
                'label-report-date-row': "रिपोर्ट दिनांक",
                'label-step': "चरण",
                'risk-intro': "अगर ध्यान न दिया जाए, तो ये स्थितियाँ धीरे-धीरे आपकी सेहत और रोज़मर्रा की ज़िंदगी पर असर डाल सकती हैं।",
                'early-treatment': "समय रहते इलाज शुरू करने से नतीजे काफ़ी बेहतर होते हैं - जीवनशैली में सुधार, दवा और डॉक्टर की देखरेख से।",
                'cta-360-desc': "अपना पूरा 360° स्वास्थ्य विश्लेषण और व्यक्तिगत रिकवरी प्लान सीधे व्हाट्सएप पर पाएं।",
                'trust-private': "निजी और गोपनीय",
                'trust-experts': "विशेषज्ञों द्वारा जाँचा गया",
                'trust-time': "2 मिनट से कम",
                'treatment-inclusions-title': "आपके इलाज में क्या शामिल है",
                'incl-doctor': "विशेषज्ञ डॉक्टर परामर्श",
                'incl-kit': "आपके लिए तैयार किया गया किट",
                'incl-diet': "आपके अनुसार डाइट और जीवनशैली प्लान",
                'label-subtotal': "उप-योग (MRP):",
                'label-product-discount': "प्रोडक्ट छूट:",
                'coupon-note': 'कूपन <strong style="color: #4f46e5;">SEHAT10</strong> लगाएं और पहले ऑर्डर पर <strong>10% अतिरिक्त छूट</strong> पाएं',
                'ugc-verified': "सत्यापित",
                'ugc-alt': "ग्राहक समीक्षा",
                'off-label': "छूट",
                'step-of': "चरण",
                'exit-title-many': "रिपोर्ट तक बस {n} कदम",
                'exit-title-one': "रिपोर्ट तक बस 1 कदम",
                'exit-head': "यही वजह है कि",
                'exit-stay': "प्रश्नावली जारी रखें",
                'exit-leave': "फिर भी छोड़ें"
            }
        };

        // Per-questionnaire copy layered over the shared base.
        //
        // The shared table above holds only what all four quizzes genuinely share -
        // buttons, the OTP flow, risk labels. Titles and the challenge buttons are
        // NOT shared: they used to live up there with men's-wellness wording, which
        // every other quiz silently inherited. Anything a config leaves out keeps
        // whatever its own template already says, so a missing key degrades to the
        // English on the page rather than to another quiz's words.
        const ownStrings = (this.config && this.config.uiStrings) || {};
        Object.keys(this.uiTranslations).forEach((lang) => {
            this.uiTranslations[lang] = Object.assign({}, this.uiTranslations[lang], ownStrings[lang] || {});
        });

        // Sequenced, not fired in parallel. setupLanguageUI() fetches the Hindi
        // catalogue; init() paints the step tabs. Run together, init() wins the race
        // and the tabs bake in whatever t() returns before hi.js lands - which is
        // English for every label not in the engine's own table. The visible symptom
        // was a half-translated tab row: "आपके बारे में  Health  जीवनशैली  Medical".
        this.setupLanguageUI().then(() => this.init(), () => this.init());
        this.setupExitGuard();

        // Fix for "Redirecting..." being stuck on back navigation
        window.addEventListener('pageshow', (event) => {
            const buyButtons = document.querySelectorAll('[data-action="buy-now"]');
            buyButtons.forEach(btn => {
                if (btn.innerText === 'Redirecting...') {
                    btn.innerText = 'Buy Now';
                    btn.disabled = false;
                }
            });
        });
    }

    resetState() {
        console.log("Resetting questionnaire state for a fresh start.");
        const oldLang = this.currentLanguage;
        
        // Reset state to initial values
        this.state = {
            currentStep: 1,
            userInfo: {},
            allAnswers: {
                concern: [],
            },
            healthScore: 0,
            reportDate: null,
            results: {},
            healthMetrics: {
                height: null,
                currentWeight: null,
                targetWeight: null,
                bmi: null
            },
            partialDocId: null,
            finalDocId: null,
            recommendedProducts: [],
        };

        // Re-initialize answer buckets for each group
        this.config.questionGroups.forEach((group) => {
            this.state.allAnswers[group.key] = [];
        });

        // Clear local storage for active session
        localStorage.removeItem(`active_session_state_${this.config.id}`);
        localStorage.removeItem(`partialDocId_${this.config.id}`);
        this.clearLead();

        // Ensure language is preserved
        this.currentLanguage = oldLang;
        
        // Update UI
        this.updateStepIndicators();
        
        // Clear any form inputs if they exist
        ['name', 'dob', 'phone', 'height', 'currentWeight', 'targetWeight'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.value = '';
        });
        
        // Clear error messages
        document.querySelectorAll('.error-message').forEach(el => el.innerText = '');
    }

    parseMarkdown(text) {
        if (!text) return "";
        // Simple bold parser: **text** -> <strong>text</strong>
        return text.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
    }

    async init() {
        const savedState = localStorage.getItem(`active_session_state_${this.config.id}`);

        // The loader starts hidden (loader-overlay.liquid) and is only ever raised by
        // finishQuestionnaire / handleShowPreviousReport, so init() has nothing to hide.

        console.log(`Initializing questionnaire: ${this.config.id}`);
        this.updateStaticUI();
        this.updateLanguageToggle();
        
        document.body.addEventListener('click', this.handleGlobalClick.bind(this));
        document.getElementById('about-you-form')?.addEventListener('submit', (e) => e.preventDefault());
        document.getElementById('health-metrics-form')?.addEventListener('submit', (e) => e.preventDefault());

        document.querySelectorAll('.otp-input-group input').forEach((input, index) => {
            this.setupOtpInputEvents(input, index);
        });

        console.log("Starting engine initialization...");
        if (savedState) {
            console.log("Found active session state in localStorage");
            try {
                const parsed = JSON.parse(savedState);
                if (parsed && parsed.currentStep > 1) {
                    this.state = { ...this.state, ...parsed };
                    this.rehydrateDynamicGroups();
                    console.log(`Resuming local session at step ${this.state.currentStep}`);
                    try {
                        console.log("Calling showStep for resume...");
                        this.showStep(this.state.currentStep);
                    } catch (e) { console.error("Error showing resumed step:", e); }
                    return;
                }
            } catch (e) { console.error("Error parsing local state:", e); }
        }

        console.log("No active session or starting from step 1. Loading state...");
        try {
            await this.loadState();
            this.rehydrateDynamicGroups();
            console.log("State loaded. Current step:", this.state.currentStep);
            this.showStep(this.state.currentStep);
        } catch (e) { console.error("Error loading state:", e); }
    }


    async handleGlobalClick(e) {
        const target = e.target.closest('[data-action]');
        if (!target) return;

        const action = target.dataset.action;
        e.preventDefault();

        if (action === 'select-concern') {
            this.handleConcernSelection(target.dataset.concernKey);
        } else if (action === 'prev') {
            this.showStep(parseInt(target.dataset.step, 10));
        } else if (action === 'start') {
            // DPDP: no answers are collected until consent is on record.
            if (!this.readConsent()) {
                const box = document.getElementById('su-consent-welcome');
                if (!box || !box.checked) {
                    const wrap = box && box.closest('.su-consent-wrap');
                    if (wrap) wrap.classList.add('has-error');
                    if (box) box.focus();
                    return;
                }
                this.recordConsent('welcome');
            }
            // Starting fresh must not throw away the name, phone and record the popup just saved.
            const lead = this.readLead();
            let leadOnly = null;
            try { leadOnly = localStorage.getItem(this.leadOnlyKey()); } catch (e) { /* private mode */ }
            this.resetState();
            this.state.consent = this.readConsent();
            if (lead) {
                this.state.partialDocId = lead.docId;
                this.state.userInfo = { name: lead.name, phone: lead.phone };
                try {
                    localStorage.setItem(`partialDocId_${this.config.id}`, lead.docId);
                    localStorage.setItem(this.leadKey(), JSON.stringify(lead));
                    if (leadOnly) localStorage.setItem(this.leadOnlyKey(), leadOnly);
                } catch (e) { /* private mode: the in-memory state still carries it */ }
                this.markLeadStarted();
            }
            this.showStep(2);
        } else if (action === 'validate-user-info') {
            this.validateUserInfo();
        } else if (action === 'prev-to-user-info') {
            this.switchForm(true);
        } else if (action === 'validate-metrics') {
            this.validateHealthMetrics();
        } else if (action === 'answer-question') {
            this.handleAnswer(target.dataset);
        } else if (action === 'submit-multi-select') {
            this.handleMultiSelectSubmit();
        } else if (action === 'prev-question') {
            this.prevQuestion();
        } else if (action === 'load-youtube') {
            this.loadYoutubeVideo(target);
        } else if (action === 'open-otp') {
            this.openOtpPopup();
        } else if (action === 'close-otp') {
            this.closeOtpPopup();
        } else if (action === 'send-otp') {
            this.sendOtp();
        } else if (action === 'resend-otp') {
            this.resendOtp();
        } else if (action === 'verify-otp') {
            this.verifyOtpFromInputs();
        } else if (action === 'buy-now') {
            await this.buyNow();
        } else if (action === 'copy-coupon') {
            this.copyCouponCode();
        } else if (action === 'close-modal') {
            this.closeModal(target);
        } else if (action === 'show-previous') {
            this.handleShowPreviousReport();
        } else if (action === 'go-back-from-results') {
            this.showStep(1);
        } else if (action === 'change-lang') {
            this.changeLanguage(target.dataset.lang);
        }
    }

    /* ----------------------------------------------------------------- language UI
     *
     * Both controls are injected from here rather than added to the four Liquid
     * templates: one implementation, and a fifth questionnaire would get them free.
     *
     * The picker is asked once per questionnaire and the answer is remembered, so
     * choosing a language never becomes a toll someone pays on every visit. Either
     * way the toggle stays in the corner afterwards - a first-run question you
     * cannot revisit is worse than never having asked.
     */
    /**
     * Translate one config string for display.
     *
     * Display only. The value stored on the option button (data-text) and the answer
     * recorded against it stay English always, because causeMapping and
     * futureRisksMapping are keyed by that English text - translating what is stored
     * would return undefined from those lookups and quietly empty out whole sections
     * of the report. Nothing here ever touches stored state.
     *
     * Anything missing from the catalogue falls back to English, so a part-finished
     * translation shows real words rather than blanks.
     */
    t(text) {
        if (typeof text !== 'string' || !text) return text;
        if (this.currentLanguage === 'en') return text;
        const dict = (window.SU_I18N && window.SU_I18N[this.currentLanguage]) || null;
        if (!dict) return text;

        const direct = dict[text];
        if (direct) return direct;

        // Config copy and catalogue keys disagree about trailing full stops in a few
        // places, and fragments get their punctuation stripped before being rejoined.
        // Try both forms rather than silently falling back to English over one dot.
        const bare = text.replace(/[.\s]+$/, '');
        if (bare !== text) {
            if (dict[bare]) return dict[bare];
        }
        if (dict[bare + '.']) return dict[bare + '.'];

        // calculateScore() hands back its sentences already wrapped in a <p>, while
        // the catalogue holds the bare sentence. Unwrap, translate, rewrap.
        const wrapped = text.match(/^\s*<p>([\s\S]*?)<\/p>\s*$/i);
        if (wrapped && dict[wrapped[1].trim()]) return '<p>' + dict[wrapped[1].trim()] + '</p>';

        return text;
    }

    /**
     * Translate a string that was built by joining fragments with " + ".
     * Used for issueTitle, the only user-facing string this codebase concatenates.
     */
    /**
     * Render one timeline month. Its sentence is assembled at runtime from a base
     * fragment plus any condition-specific extras, so the joined string can never be
     * a catalogue key - translate each fragment, then join with the sentence
     * punctuation the language actually uses (Devanagari ends clauses with a danda).
     */
    joinTimelineParts(data) {
        const parts = (data && data.parts && data.parts.length) ? data.parts : null;
        if (!parts) return this.t((data && data.general) || '');
        const hi = this.currentLanguage === 'hi';
        const sep = hi ? '। ' : '. ';
        const end = hi ? '।' : '.';
        const done = parts
            .map((fragment) => this.t(fragment))
            .map((fragment) => String(fragment).replace(/[.।\s]+$/, ''))
            .filter(Boolean);
        return done.length ? done.join(sep) + end : '';
    }

    tJoined(text) {
        if (typeof text !== 'string' || !text) return text;
        if (this.currentLanguage === 'en') return text;
        const whole = this.t(text);
        if (whole !== text) return whole;                 // exact match wins
        // Titles are assembled with " + " on the weight quizzes and ", " on women's
        // wellness. Translate the pieces and rejoin with the separator that was used,
        // so a title never renders half in each language.
        for (const sep of [' + ', ', ']) {
            if (!text.includes(sep)) continue;
            const parts = text.split(sep).map((p) => p.trim());
            const hit = parts.map((p) => this.t(p));
            if (hit.some((v, i) => v !== parts[i])) return hit.join(sep);
        }
        return text;
    }

    injectLanguageStyles() {
        if (document.getElementById('su-lang-style')) return;
        const st = document.createElement('style');
        st.id = 'su-lang-style';
        st.textContent = [
            // Anchored to the card's own top-right corner, not the viewport. Fixed
            // positioning left it floating over whatever happened to be underneath -
            // on the report it sat on top of a product title.
            '.su-lang-toggle{position:absolute;top:10px;right:14px;z-index:30;display:flex;',
            'border:1px solid #e5e7eb;border-radius:999px;background:#fff;overflow:hidden;',
            'box-shadow:0 1px 2px rgba(17,24,39,.06),0 6px 16px -10px rgba(17,24,39,.25);',
            'font-family:"Roboto",system-ui,sans-serif}',
            // Fallback: if the toggle could not be mounted inside the card it stays on
            // <body>, where absolute would resolve against the page. Pin it instead.
            'body>.su-lang-toggle{position:fixed;top:14px;right:14px;z-index:9000}',
            '.su-lang-toggle .lang-btn{border:0;background:transparent;cursor:pointer;',
            'padding:6px 14px;font-size:12.5px;font-weight:700;color:#6b7280;line-height:1.2;',
            'transition:background .15s,color .15s}',
            '.su-lang-toggle .lang-btn+.lang-btn{border-left:1px solid #e5e7eb}',
            '.su-lang-toggle .lang-btn.active{background:#ee204a;color:#fff}',
            '.su-lang-toggle .lang-btn:focus-visible{outline:2px solid #ee204a;outline-offset:-2px}',
            // flex-start + overflow + margin:auto on the card keeps it centred when it fits and
            // scrollable (never cut off at the top) on a short phone with the keyboard open.
            '.su-lang-modal{position:fixed;inset:0;z-index:9500;display:flex;align-items:flex-start;overflow-y:auto;',
            'justify-content:center;padding:20px;background:rgba(17,24,39,.55);',
            'font-family:"Roboto",system-ui,sans-serif;',
            'animation:su-lang-fade .28s ease forwards}',
            // Dismissal is driven by .su-lang-modal--out so the card can animate out
            // before the element is removed from the DOM.
            '.su-lang-modal--out{animation:su-lang-fade .22s ease reverse forwards;pointer-events:none}',
            '.su-lang-card{line-height:1.4;position:relative;margin:auto;background:#fff;border-radius:16px;padding:20px 22px 18px;max-width:380px;',
            'width:100%;text-align:center;box-shadow:0 24px 60px -20px rgba(17,24,39,.5);',
            'animation:su-lang-pop .34s cubic-bezier(.16,.84,.44,1) forwards}',
            '.su-lang-modal--out .su-lang-card{animation:su-lang-pop .22s ease reverse forwards}',
            '@keyframes su-lang-fade{from{opacity:0}to{opacity:1}}',
            '@keyframes su-lang-pop{from{opacity:0;transform:translateY(12px) scale(.96)}',
            'to{opacity:1;transform:none}}',
            '.su-lang-card h2{margin:0 0 2px;font-size:18px;font-weight:700;color:#111827}',
            '.su-lang-card p{margin:0 0 12px;font-size:13px;color:#6b7280;line-height:1.5}',
            '.su-lang-opts{display:grid;grid-template-columns:1fr 1fr;gap:10px}',
            '.su-lang-opts button{padding:9px 8px;line-height:1.3;border-radius:12px;border:1.5px solid #e5e7eb;',
            'background:#fff;cursor:pointer;font-family:inherit;transition:border-color .15s,background .15s}',
            '.su-lang-opts button:hover{border-color:#ee204a;background:#fff5f7}',
            '.su-lang-opts button:focus-visible{outline:2px solid #ee204a;outline-offset:2px}',
            '.su-lang-opts .big{display:block;font-size:17px;font-weight:700;color:#111827;margin-bottom:0}',
            '.su-lang-opts .small{display:block;font-size:12px;color:#6b7280}',
            // Name and phone, asked together with the language: both required.
            '.su-lang-fields{display:grid;gap:8px;margin:0 0 12px;text-align:left}',
            '.su-lang-field label{display:block;margin:0 0 3px;font-size:12.5px;font-weight:600;color:#374151}',
            '.su-lang-field label span{font-weight:500;color:#6b7280}',
            '.su-lang-field input{width:100%;box-sizing:border-box;padding:8px 12px;font:inherit;font-size:14px;line-height:1.3;',
            'color:#111827;background:#fff;border:1.5px solid #e5e7eb;border-radius:8px;transition:border-color .15s}',
            '.su-lang-field input:focus{outline:none;border-color:#ee204a}',
            '.su-lang-field.has-error input{border-color:#dc2626}',
            '.su-lang-err{display:none;margin:3px 0 0;font-size:12px;line-height:1.4;color:#dc2626}',
            '.su-lang-field.has-error .su-lang-err{display:block}',
            '.su-lang-pick{margin:0 0 7px;font-size:12.5px;font-weight:600;color:#374151}',
            '.su-lang-pick span{font-weight:500;color:#6b7280}',
            '.su-lang-opts.is-busy{opacity:.6;pointer-events:none}',
            '.su-lang-close{position:absolute;top:8px;right:8px;width:30px;height:30px;padding:0;border:0;',
            'border-radius:50%;background:transparent;color:#6b7280;font-size:24px;line-height:1;cursor:pointer;',
            'display:flex;align-items:center;justify-content:center;transition:background .15s,color .15s}',
            '.su-lang-close:hover{background:#f3f4f6;color:#111827}',
            '.su-lang-close:focus-visible{outline:2px solid #ee204a;outline-offset:1px}',
            '@media (max-width:560px){.su-lang-toggle{top:8px;right:10px}',
            '.su-lang-toggle .lang-btn{padding:5px 11px;font-size:12px}}',
            '@media (prefers-reduced-motion:reduce){.su-lang-toggle .lang-btn,.su-lang-opts button{transition:none}',
            '.su-lang-modal,.su-lang-card,.su-lang-modal--out,.su-lang-modal--out .su-lang-card{animation:none}}',
            // DPDP consent tickbox (popup + welcome screen)
            '.su-consent-wrap{margin:0 0 12px;text-align:left}',
            '#step-1 .su-consent-wrap{margin:18px 0 0;max-width:620px}',
            '.su-consent{display:flex;gap:10px;align-items:flex-start;margin:0;font-size:12px;font-weight:400;line-height:1.55;letter-spacing:normal;color:#6b7280;cursor:pointer}',
            // Drawn by hand so it matches the inputs: hairline border, brand red + white tick when ticked.
            '.su-consent input{-webkit-appearance:none;appearance:none;flex:none;width:18px;height:18px;margin:1px 0 0;border:1px solid #d1d5db;border-radius:5px;',
            'background:#fff center/12px 12px no-repeat;cursor:pointer;transition:background-color .15s,border-color .15s}',
            '.su-consent input:hover{border-color:#9ca3af}',
            '.su-consent input:checked{border-color:#ee204a;background-color:#ee204a;background-image:url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' viewBox=\'0 0 12 12\'%3E%3Cpath d=\'M2.5 6.2l2.3 2.3 4.7-4.9\' fill=\'none\' stroke=\'%23fff\' stroke-width=\'1.8\' stroke-linecap=\'round\' stroke-linejoin=\'round\'/%3E%3C/svg%3E")}',
            '.su-consent input:focus-visible{outline:2px solid #ee204a;outline-offset:2px}',
            '.su-consent a{color:#111827;text-decoration:underline;text-underline-offset:2px;white-space:nowrap}',
            '.su-consent-hi{display:block;margin-top:4px}',
            '.su-consent-err{display:none;margin:4px 0 0 28px;font-size:12px;line-height:1.4;color:#dc2626}',
            '.su-consent-wrap.has-error .su-consent-err{display:block}',
            '.su-consent-wrap.has-error input{border-color:#dc2626;box-shadow:0 0 0 3px rgba(220,38,38,.14)}'
        ].join('');
        document.head.appendChild(st);
    }

    renderLanguageToggle() {
        if (document.querySelector('.su-lang-toggle')) return;
        const wrap = document.createElement('div');
        wrap.className = 'su-lang-toggle';
        wrap.setAttribute('role', 'group');
        wrap.setAttribute('aria-label', 'Language / भाषा');
        // data-action is what the engine's existing click delegation already listens for.
        wrap.innerHTML =
            '<button type="button" class="lang-btn" data-action="change-lang" data-lang="en" lang="en">EN</button>' +
            '<button type="button" class="lang-btn" data-action="change-lang" data-lang="hi" lang="hi">हिं</button>';
        // Mounted inside the card so it rides the card's top-right corner. .container
        // is already position:relative, so no layout change is needed to host it.
        const host = document.querySelector('#questionnaire .container') || document.body;
        host.appendChild(wrap);
        this.updateLanguageToggle();
    }

    langChosenKey() {
        const id = (this.config && this.config.id) || 'default';
        return 'su_lang_chosen_' + id;
    }

    hasChosenLanguage() {
        // In-memory flag first: when localStorage throws (private mode, cookies off)
        // the stored answer can never be read back, and the picker would reappear on
        // every page of the questionnaire. Remembering it for the session is enough.
        if (this._langChosen) return true;
        try { return !!localStorage.getItem(this.langChosenKey()); } catch (e) { return false; }
    }

    // True when this browser has a questionnaire already past the welcome screen. The popup is
    // only for the start, so a returning visitor is not asked for their details again mid-way.
    hasSessionInProgress() {
        try {
            const saved = JSON.parse(localStorage.getItem('active_session_state_' + this.config.id) || 'null');
            return !!(saved && saved.currentStep > 1);
        } catch (e) { return false; }
    }

    markLanguageChosen() {
        this._langChosen = true;
        try { localStorage.setItem(this.langChosenKey(), '1'); } catch (e) { /* private mode */ }
    }

    /* ---- Contact captured by the language popup ---------------------------------------
       The popup asks for name + phone and writes them to partial_submissions straight away,
       so a visitor who leaves without starting still leaves a lead. The record's id and the
       contact are remembered here so that "About you" can prefill them and then COMPLETE the
       same record instead of creating a second one. */
    leadKey() { return 'su_lead_' + ((this.config && this.config.id) || 'default'); }
    leadOnlyKey() { return 'su_lead_only_' + ((this.config && this.config.id) || 'default'); }

    readLead() {
        try {
            const lead = JSON.parse(localStorage.getItem(this.leadKey()) || 'null');
            return lead && lead.docId ? lead : null;
        } catch (e) { return null; }
    }

    clearLead() {
        try {
            localStorage.removeItem(this.leadKey());
            localStorage.removeItem(this.leadOnlyKey());
        } catch (e) { /* private mode */ }
    }

    /* ---- DPDP consent ---------------------------------------------------------------
       Asked once per questionnaire per browser. Kept in localStorage and on this.state, so
       persistData() copies it to the partial record and saveSubmission() to the final one. */
    consentKey() { return 'su_consent_' + ((this.config && this.config.id) || 'default'); }

    readConsent() {
        if (this._consent) return this._consent;
        try {
            const c = JSON.parse(localStorage.getItem(this.consentKey()) || 'null');
            return c && c.given ? c : null;
        } catch (e) { return null; }
    }

    recordConsent(where, lang = this.currentLanguage) {
        const c = {
            given: true,
            at: new Date().toISOString(),
            version: QuestionnaireEngine.CONSENT_VERSION,
            where: where,
            language: lang,
            text: QuestionnaireEngine.CONSENT_TEXT[lang] || QuestionnaireEngine.CONSENT_TEXT.en
        };
        this._consent = c;
        this.state.consent = c;
        try { localStorage.setItem(this.consentKey(), JSON.stringify(c)); } catch (e) { /* private mode */ }
        return c;
    }

    // Tickbox under the welcome screen's Start button, for visitors who closed the
    // language popup. Not drawn once consent is on record.
    renderWelcomeConsent() {
        const step1 = document.getElementById('step-1');
        if (!step1 || step1.querySelector('.su-consent-wrap') || this.readConsent()) return;
        const wrap = document.createElement('div');
        wrap.className = 'su-consent-wrap';
        wrap.innerHTML =
            '<label class="su-consent"><input type="checkbox" id="su-consent-welcome">' +
            '<span data-i18n="consent-label">' + QuestionnaireEngine.CONSENT_TEXT.en + '</span></label>' +
            '<div class="su-consent-err" role="alert" data-i18n="consent-error">Please tick this box to continue.</div>';
        wrap.querySelector('input').addEventListener('change', () => wrap.classList.remove('has-error'));
        step1.appendChild(wrap);
    }

    async saveLeadContact(name, phone) {
        // Visible to the rest of the flow straight away, even if the write below fails.
        this.state.userInfo = Object.assign({}, this.state.userInfo, { name, phone });
        if (!this.db) { console.warn('Lead not saved: Firestore is not ready.'); return; }

        const id = this.config.id;
        const col = this.db.collection('partial_submissions');
        // One record per visitor: reuse one that already exists (an earlier visit on this
        // browser) rather than starting a second.
        let docId = this.state.partialDocId || localStorage.getItem('partialDocId_' + id);
        let created = false;

        if (docId) {
            await col.doc(docId).set({ name, phone, userInfo: { name, phone }, consent: this.readConsent(), lastUpdated: new Date() }, { merge: true });
        } else {
            const ref = col.doc();
            docId = ref.id;
            await ref.set({
                timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                name: name,
                phone: phone,
                userInfo: { name, phone },
                status: 'incomplete',
                reminderSent: false,
                questionnaireId: id,
                source: 'language_popup',
                // Told apart from a real partial (someone who began the questionnaire): these two
                // flip to leadOnly:false / stage:'started' once they click Start Questionnaire.
                leadOnly: true,
                stage: 'popup',
                consent: this.readConsent(),
                createdAt: new Date(),
                lastUpdated: new Date()
            });
            created = true;
            if (typeof fbq === 'function') fbq('track', 'Contact');
        }

        this.state.partialDocId = docId;
        try {
            localStorage.setItem('partialDocId_' + id, docId);
            localStorage.setItem(this.leadKey(), JSON.stringify({ docId, name, phone }));
            // A record this popup made has no answers yet, so coming back must not ask
            // "resume your previous session?" for it. One that already had progress keeps asking.
            if (created) localStorage.setItem(this.leadOnlyKey(), '1');
        } catch (e) { /* private mode: the in-memory state still carries it */ }
        this.saveLocalState();
    }

    // The visitor clicked Start Questionnaire: the record stops being a popup-only lead.
    // Best effort, never blocks the questionnaire.
    markLeadStarted() {
        if (!this.db || !this.state.partialDocId) return;
        this.db.collection('partial_submissions').doc(this.state.partialDocId)
            .set({ leadOnly: false, stage: 'started', startedAt: new Date(), lastUpdated: new Date(), consent: this.state.consent || null }, { merge: true })
            .catch((err) => console.error('markLeadStarted failed:', err));
    }

    // Fills "About you" from the popup's name and phone, without touching anything the visitor typed.
    prefillAboutYou() {
        const lead = this.readLead() || {};
        const info = this.state.userInfo || {};
        const u = { name: info.name || lead.name, phone: info.phone || lead.phone };
        const fill = (fieldId, value) => {
            const el = document.getElementById(fieldId);
            if (el && !el.value && value) el.value = value;
        };
        fill('name', u.name);
        fill('phone', u.phone);
    }

    showLanguagePicker() {
        if (this.hasChosenLanguage() || document.querySelector('.su-lang-modal')) return;

        const modal = document.createElement('div');
        modal.className = 'su-lang-modal';
        modal.setAttribute('role', 'dialog');
        modal.setAttribute('aria-modal', 'true');
        modal.setAttribute('aria-label', 'Choose a language / भाषा चुनें');
        // Both options are shown in BOTH scripts on purpose: someone who reads only
        // Hindi must be able to find the Hindi button without first reading English.
        modal.innerHTML =
            '<div class="su-lang-card">' +
              '<button type="button" class="su-lang-close" data-close aria-label="Close / बंद करें">&times;</button>' +
              '<h2>Choose your language</h2>' +
              '<p lang="hi">अपनी भाषा चुनें</p>' +
              '<div class="su-lang-fields">' +
                '<div class="su-lang-field" data-field="name">' +
                  '<label for="su-lead-name">Your name <span lang="hi">/ आपका नाम</span></label>' +
                  '<input id="su-lead-name" type="text" autocomplete="name" maxlength="60" required>' +
                  '<div class="su-lang-err" role="alert"></div>' +
                '</div>' +
                '<div class="su-lang-field" data-field="phone">' +
                  '<label for="su-lead-phone">Mobile number <span lang="hi">/ मोबाइल नंबर</span></label>' +
                  '<input id="su-lead-phone" type="tel" inputmode="numeric" autocomplete="tel-national" maxlength="10" placeholder="10-digit number" required>' +
                  '<div class="su-lang-err" role="alert"></div>' +
                '</div>' +
              '</div>' +
              '<div class="su-consent-wrap" data-field="consent">' +
                '<label class="su-consent"><input type="checkbox" id="su-lead-consent">' +
                  '<span>' + QuestionnaireEngine.CONSENT_TEXT.en +
                  '<span class="su-consent-hi" lang="hi">' + QuestionnaireEngine.CONSENT_TEXT.hi + '</span></span>' +
                '</label>' +
                '<div class="su-consent-err" role="alert">Please tick this box to continue. / आगे बढ़ने के लिए कृपया इस बॉक्स पर टिक करें।</div>' +
              '</div>' +
              '<div class="su-lang-pick">Now tap your language <span lang="hi">/ अब अपनी भाषा चुनें</span></div>' +
              '<div class="su-lang-opts">' +
                '<button type="button" data-pick="en"><span class="big">English</span><span class="small">Continue in English</span></button>' +
                '<button type="button" data-pick="hi" lang="hi"><span class="big">हिंदी</span><span class="small">हिंदी में जारी रखें</span></button>' +
              '</div>' +
            '</div>';

        // Digits only in the phone box, so a pasted "+91 98765 43210" still lands as a number.
        const nameInput = modal.querySelector('#su-lead-name');
        const phoneInput = modal.querySelector('#su-lead-phone');
        phoneInput.addEventListener('input', () => {
            let d = phoneInput.value.replace(/\D/g, '');
            if (d.length > 10 && d.indexOf('91') === 0) d = d.slice(2);
            else if (d.length > 10 && d.charAt(0) === '0') d = d.slice(1);
            phoneInput.value = d.slice(0, 10);
        });
        modal.querySelector('#su-lead-consent').addEventListener('change', (e) => {
            e.target.closest('.su-consent-wrap').classList.remove('has-error');
        });
        [nameInput, phoneInput].forEach((inp) => inp.addEventListener('input', () => {
            inp.closest('.su-lang-field').classList.remove('has-error');
        }));
        nameInput.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); phoneInput.focus(); } });

        const showFieldError = (field, msg) => {
            const box = modal.querySelector('[data-field="' + field + '"]');
            box.classList.add('has-error');
            box.querySelector('.su-lang-err').textContent = msg;
        };

        // Closing (the X, a tap outside the card, or Escape) skips the popup for this visit. It is
        // not a language choice and saves nothing, so it is asked again next time; the EN/हिं
        // toggle appears so the language can still be switched.
        const dismiss = () => {
            if (modal.classList.contains('su-lang-modal--out')) return;
            if (modal.querySelector('.su-lang-opts.is-busy')) return; // a save is in flight
            document.removeEventListener('keydown', onKey);
            modal.classList.add('su-lang-modal--out');
            modal.addEventListener('animationend', () => modal.remove(), { once: true });
            setTimeout(() => modal.remove(), 400);
            this.renderLanguageToggle();
            this.updateStaticUI();
        };
        const onKey = (e) => { if (e.key === 'Escape') dismiss(); };
        document.addEventListener('keydown', onKey);
        // A drag that starts in a field and ends on the backdrop (selecting text) is not a tap outside.
        let downOnBackdrop = false;
        modal.addEventListener('pointerdown', (e) => { downOnBackdrop = e.target === modal; });

        modal.addEventListener('click', async (e) => {
            if (e.target.closest('[data-close]') || (e.target === modal && downOnBackdrop)) { dismiss(); return; }
            const btn = e.target.closest('[data-pick]');
            if (!btn) return;
            const lang = btn.dataset.pick;

            // Name and phone are both required before the visitor can go on.
            const name = nameInput.value.trim();
            const phone = phoneInput.value.trim();
            const nameOk = name.length >= 2 && /\p{L}/u.test(name);
            const phoneOk = /^\d{10}$/.test(phone);
            if (!nameOk) showFieldError('name', 'Please enter your name. / कृपया अपना नाम दर्ज करें।');
            if (!phoneOk) showFieldError('phone', 'Enter a valid 10-digit mobile number. / सही 10 अंकों का मोबाइल नंबर दर्ज करें।');
            const consentBox = modal.querySelector('#su-lead-consent');
            if (!consentBox.checked) modal.querySelector('[data-field="consent"]').classList.add('has-error');
            if (!nameOk || !phoneOk || !consentBox.checked) {
                (!nameOk ? nameInput : !phoneOk ? phoneInput : consentBox).focus();
                return;
            }
            // Before the save below, which writes it onto the record.
            this.recordConsent('language_popup', lang);
            const welcomeBox = document.querySelector('#step-1 .su-consent-wrap');
            if (welcomeBox) welcomeBox.remove();

            // Saved before the modal closes, but never allowed to trap the visitor: a slow or
            // failed write is logged and the questionnaire carries on (About You creates the
            // record later if this one did not go through).
            const opts = modal.querySelector('.su-lang-opts');
            opts.classList.add('is-busy');
            await Promise.race([
                this.saveLeadContact(name, phone).catch((err) => console.error('Lead save failed:', err)),
                new Promise((resolve) => setTimeout(resolve, 3500))
            ]);
            opts.classList.remove('is-busy');

            document.removeEventListener('keydown', onKey);
            this.markLanguageChosen();
            this.prefillAboutYou();
            // Let the exit animation finish, but never leave the overlay behind if
            // animationend does not fire (reduced motion, background tab).
            modal.classList.add('su-lang-modal--out');
            modal.addEventListener('animationend', () => modal.remove(), { once: true });
            setTimeout(() => modal.remove(), 400);
            // changeLanguage returns early when the language already matches, so English
            // has to be applied by hand or picking it would leave nothing marked active.
            if (lang === this.currentLanguage) {
                this.updateStaticUI();
                this.updateLanguageToggle();
            } else {
                this.changeLanguage(lang);
            }
            this.renderLanguageToggle();
        });

        document.body.appendChild(modal);
        const first = modal.querySelector('[data-pick]');
        if (first) first.focus();
    }

    async setupLanguageUI() {
        this.injectLanguageStyles();
        // A returning Hindi visitor has the language stored but no catalogue in the
        // page - fetch it before the first paint so nothing flashes English.
        if (this.currentLanguage !== 'en') {
            await this.loadCatalogue(this.currentLanguage);
            this.updateStaticUI();
        }
        if (this.hasChosenLanguage() || this.hasSessionInProgress()) {
            this.renderLanguageToggle();
        } else {
            // The toggle appears only after the choice, so the two controls never ask
            // the same question at the same moment.
            this.showLanguagePicker();
        }
        this.renderWelcomeConsent();
        this.updateStaticUI();
    }

    /**
     * Read the stored language without letting a storage failure take the page down.
     * Private mode and cookie-blocking both throw on localStorage access.
     */
    readStoredLang() {
        try {
            const id = (this.config && this.config.id) || 'default';
            return localStorage.getItem(`selected_lang_${id}`) || 'en';
        } catch (e) {
            return 'en';
        }
    }

    /**
     * Fetch a language catalogue on demand.
     *
     * The Hindi file is ~110KB of Devanagari. Loading it in the page head made every
     * English visitor pay for a language they never selected, so it is fetched the
     * first time that language is actually chosen and cached on window from then on.
     */
    async loadCatalogue(lang) {
        if (lang === 'en') return true;
        if (window.SU_I18N && window.SU_I18N[lang]) return true;
        if (this._catalogueLoading) return this._catalogueLoading;
        this._catalogueLoading = new Promise((resolve) => {
            let settled = false;
            const done = (ok) => { if (!settled) { settled = true; resolve(ok); } };
            const el = document.createElement('script');
            // Shopify serves theme files from its asset CDN - there is no /i18n/ route
            // there, so a hardcoded path 404s and the whole catalogue silently fails to
            // load (uiTranslations still work, so only t()-driven copy stays English).
            // The template publishes the real URL via asset_url; the path is the
            // fallback for any host that serves the folder directly.
            el.src = (window.SU_I18N_URL && window.SU_I18N_URL[lang]) || ('/i18n/' + lang + '.js');
            // A failed fetch must not strand the visitor: resolve either way and let
            // t() fall back to English rather than showing a half-translated page.
            el.onload = () => done(true);
            el.onerror = () => { console.warn('[i18n] could not load', lang); done(false); };
            // Startup now waits on this before painting, so a request that neither
            // loads nor errors (dead network, captive portal) must not hang the page.
            setTimeout(() => { if (!settled) console.warn('[i18n] timed out loading', lang); done(false); }, 6000);
            document.head.appendChild(el);
        });
        return this._catalogueLoading;
    }

    async changeLanguage(lang) {
        if (this.currentLanguage === lang) return;
        await this.loadCatalogue(lang);
        this.currentLanguage = lang;
        try {
            const id = (this.config && this.config.id) || 'default';
            localStorage.setItem(`selected_lang_${id}`, lang);
        } catch (e) { /* private mode - switch still works, it just is not remembered */ }

        document.documentElement.lang = lang;

        // Static chrome and the toggle first, then whatever is currently on screen.
        this.updateStaticUI();
        this.updateLanguageToggle();

        // Re-render the step in place rather than restarting: switching language
        // mid-questionnaire must never cost someone the answers they already gave.
        if (this.state.currentStep === 99) {
            this.renderResults();
        } else if (this.state.currentStep >= 3 && this.state.currentStep <= 98) {
            const group = this.config.questionGroups.find(g => g.step === this.state.currentStep);
            if (group) this.renderQuestionGroup(group);
        } else {
            this.showStep(this.state.currentStep);
        }
    }

    updateStaticUI(scope = document) {
        const langData = this.uiTranslations[this.currentLanguage];
        if (!langData) return;

        // Was only set inside changeLanguage(), so a returning Hindi visitor got a page
        // with no lang at all. It drives the Devanagari typography rules in the
        // stylesheet, and tells screen readers and browser translation what this is.
        try { document.documentElement.lang = this.currentLanguage; } catch (e) { /* no-op */ }

        scope.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.dataset.i18n;
            const translation = langData[key];
            if (translation) {
                if (el.tagName === 'INPUT') {
                    el.placeholder = translation;
                } else if (el.tagName === 'IMG') {
                    // An image has no text content - writing innerHTML would do nothing
                    // and its accessible name would stay English for screen readers and
                    // whenever the image fails to load.
                    el.alt = translation;
                } else {
                    el.innerHTML = translation;
                }
            }
        });

        // Update progress configs for headers
        this.progressConfig.forEach(p => {
            if (langData[p.id]) {
                p.label = langData[p.id];
            } else if (p.sourceLabel) {
                // Derived from the group key when the config gave no label, so it is
                // not a catalogue key by itself - look up the display form instead.
                p.label = this.t(p.sourceLabel);
            }
        });
        
        this.updateStepIndicators();
    }

    updateLanguageToggle() {
        document.querySelectorAll('.lang-btn').forEach(btn => {
            btn.classList.toggle('active', btn.dataset.lang === this.currentLanguage);
        });
    }

    switchForm(showUserInfo) {
        const infoSection = document.getElementById('user-info-section');
        const metricsSection = document.getElementById('metrics-section');
        if (infoSection) infoSection.style.display = showUserInfo ? 'block' : 'none';
        if (metricsSection) metricsSection.style.display = showUserInfo ? 'none' : 'block';
        // Visual Version Label for Debugging
        const footerNote = document.getElementById('footer-version-note');
        if (footerNote) {
            const lang = this.currentLanguage || 'en';
            footerNote.innerText = `Version: ${this.version} [${lang.toUpperCase()}]`;
            footerNote.style.fontSize = '12px';
            footerNote.style.color = '#ccc';
            footerNote.style.marginTop = '20px';
        }

        this.scrollToTopIfMobile();
    }

    showStep(step) {
        console.log(`[showStep] Triggered for step: ${step}`);
        this.state.currentStep = step;
        this.saveLocalState();
        // Only right after a tap/click: Chrome makes Back skip history entries added
        // without one, so arming from a page-load resume would silently do nothing.
        if (!navigator.userActivation || navigator.userActivation.isActive) this.armExitGuard();
        const questionnaireEl = document.getElementById('questionnaire');
        if (questionnaireEl) {
            if (step === 99) { // Results mode
                questionnaireEl.classList.add('full-screen-results', 'results-mode');
            } else {
                questionnaireEl.classList.remove('full-screen-results', 'results-mode');
            }
        }

        document.querySelectorAll('.step').forEach((s) => {
            if (s && s.classList) s.classList.remove('active');
        });

        const header = document.querySelector('#questionnaire .header');
        if (header) header.style.display = step === 1 ? 'block' : 'none';

        const langSwitch = document.querySelector('.language-switch');
        if (langSwitch) langSwitch.style.display = 'flex'; // Always visible

        if (step === 1) {
            const step1El = document.getElementById('step-1');
            if (step1El) step1El.classList.add('active');
            const navigation = document.getElementById('question-navigation');
            if (navigation) navigation.style.display = 'none';
        }

        const lastQuestionGroup = this.config.questionGroups[this.config.questionGroups.length - 1];
        const resultsStep = lastQuestionGroup ? lastQuestionGroup.step + 1 : 2;

        if (step === resultsStep || step === 99) {
            const isJustShowingPrevious = step === 99;
            const originalStep = this.state.currentStep;
            
            if (!isJustShowingPrevious) {
                this.state.currentStep = lastQuestionGroup.step;
                const desktopSteps = document.getElementById('desktop-steps');
                const mobileIndicator = document.getElementById('mobile-step-indicator');

                if (desktopSteps) desktopSteps.style.display = 'flex';
                if (mobileIndicator) mobileIndicator.style.display = 'block';

                this.updateStepIndicators();
                this.state.currentStep = originalStep;

                const stepQuestionEl = document.getElementById('step-question');
                if (stepQuestionEl) stepQuestionEl.classList.add('active');

                const contentContainer = document.getElementById('question-content');
                const navContainer = document.getElementById('question-navigation');
                if (navContainer) navContainer.style.display = 'none';

                if (contentContainer) {
                    const title = this.uiTranslations[this.currentLanguage]['great-job'] || "Great Job!";
                    const msg = this.uiTranslations[this.currentLanguage]['thank-you-msg'] || "Thank you for completing the assessment.<br>We are now generating your personalized report.";

                    contentContainer.innerHTML = `
                        <div class="thank-you-card" style="text-align: center; padding: 40px 20px; animation: fadein 0.8s;">
                            <div style="font-size: 60px; margin-bottom: 20px;">🎉</div>
                            <h2 style="margin-bottom: 15px; color: #333; font-weight: bold;">${title}</h2>
                            <p style="font-size: 18px; color: #555; line-height: 1.6;">
                                ${msg}
                            </p>
                            <style>
                                @keyframes fadein { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
                            </style>
                        </div>
                    `;
                }
                setTimeout(() => {
                    const dSteps = document.getElementById('desktop-steps');
                    const mInd = document.getElementById('mobile-step-indicator');
                    if (dSteps) dSteps.style.display = 'none';
                    if (mInd) mInd.style.display = 'none';
                    this.finishQuestionnaire();
                }, 2000);
            } else {
                // Just showing result page
                const dSteps = document.getElementById('desktop-steps');
                const mInd = document.getElementById('mobile-step-indicator');
                if (dSteps) dSteps.style.display = 'none';
                if (mInd) mInd.style.display = 'none';

                const resultPageEl = document.getElementById('result-page');
                if (resultPageEl) {
                    resultPageEl.classList.add('active');
                    this.renderResults(); // Ensure UI is populated with restored data
                }
            }
            return;
        }

        const navContainer = document.getElementById('question-navigation');
        if (navContainer) navContainer.style.display = 'flex';

        const questionGroup = this.config.questionGroups.find((g) => g.step === step);
        if (questionGroup) {
            if (step === 3 && this.config.id === 'mens-wellness' && questionGroup.key === 'concern') {
                const step3El = document.getElementById('step-3');
                if (step3El) step3El.classList.add('active');
                this.updateStepIndicators();
                this.scrollToTopIfMobile();
                this.persistData();
                return;
            }
            const stepQuestionEl = document.getElementById('step-question');
            if (stepQuestionEl) {
                stepQuestionEl.classList.add('active');
                this.renderQuestionGroup(questionGroup);
            }
        } else {
            const stepEl = document.getElementById(`step-${step}`);
            if (stepEl) stepEl.classList.add('active');
            // "About you": the name and phone from the language popup are already filled in.
            if (step === 2) this.prefillAboutYou();
        }

        const desktopSteps = document.getElementById('desktop-steps');
        const mobileIndicator = document.getElementById('mobile-step-indicator');
        const lastQuestionStep = this.config.questionGroups.length > 0 ? this.config.questionGroups[this.config.questionGroups.length - 1].step : 2;

        if (step >= 2 && step <= lastQuestionStep) {
            if (desktopSteps) desktopSteps.style.display = 'flex';
            if (mobileIndicator) mobileIndicator.style.display = 'block';
            this.updateStepIndicators();
        } else {
            if (desktopSteps) desktopSteps.style.display = 'none';
            if (mobileIndicator) mobileIndicator.style.display = 'none';
        }

        this.scrollToTopIfMobile();
        this.persistData();
    }

    /**
     * A dynamic group's questions live only in memory: the config is re-parsed with
     * `questions: []` on every load, while its answers come back from localStorage.
     * That mismatch made renderQuestionGroup see 0 questions / N answers, treat the
     * group as finished and skip forward - which is why Previous did nothing at the
     * next group's first question, and why stepping back into the last group
     * re-fired finishQuestionnaire (and its loader) instead of showing a question.
     */
    rehydrateDynamicGroups() {
        const bank = this.config.questionBank;
        const concern = (this.state.allAnswers && this.state.allAnswers.concern || [])[0];
        if (!bank || !concern) return;
        const key = String(concern.text || '').toLowerCase();
        for (const g of this.config.questionGroups) {
            if (g.isDynamic && !(g.questions || []).length && bank[key]) {
                g.questions = bank[key];
                this.progressConfig = this.progressConfig.map((p) =>
                    p.key === g.key ? { ...p, totalQuestions: g.questions.length } : p);
            }
        }
    }

    handleConcernSelection(concernKey) {
        const config = this.config;
        if (config.id !== 'mens-wellness') return;

        this.state.allAnswers.concern = [{
            question: "Selected Challenge",
            text: concernKey.toUpperCase(),
            score: 0
        }];
        this.state.allAnswers.sexual_health = [];

        const dynamicGroup = config.questionGroups.find(g => g.key === 'sexual_health');
        if (dynamicGroup) {
            dynamicGroup.questions = config.questionBank[concernKey] || [];
            this.progressConfig = this.progressConfig.map(g => {
                if (g.key === 'sexual_health') {
                    return {
                        ...g,
                        totalQuestions: dynamicGroup.questions.length
                    };
                }
                return g;
            });
        }
        this.showStep(4);
    }

    /**
     * A DOM-safe token for a group key. Keys are authored freely across the four
     * configs - 'Weight Loss' and 'Health' sit beside 'lifestyle' and 'weightLoss' -
     * and interpolating one straight into an id produced id="...-Weight Loss", which
     * is invalid HTML and unreachable from any CSS or querySelector.
     */
    stepDomId(key) {
        return String(key).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    }

    updateStepIndicators() {
        const steps = this.progressConfig;
        const currentIndex = steps.findIndex(g => g.step === this.state.currentStep);
        const currentGroupConfig = currentIndex >= 0 ? steps[currentIndex] : null;

        const desktopContainer = document.getElementById('desktop-steps');

        // The mobile readout only means something on a real step. The desktop row is
        // still rebuilt below, so a language switch on the welcome screen reaches the
        // tabs instead of returning early and leaving them in the previous language.
        if (currentGroupConfig) {
            const answered = this.state.allAnswers[currentGroupConfig.key]?.length || 0;
            const totalInStep = currentGroupConfig.totalQuestions || 1;
            const isForm = currentGroupConfig.type === 'form';

            const mobileNumber = document.getElementById('mobile-step-number-container');
            const mobileCounter = document.getElementById('mobile-question-counter');
            const mobileStepName = document.getElementById('mobile-step-name');
            const mobileProgressFill = document.getElementById('mobile-step-progress-fill');

            if (mobileNumber) mobileNumber.textContent = currentGroupConfig.displayStep;
            if (mobileStepName) mobileStepName.textContent = currentGroupConfig.label;

            // Guarded like its siblings. Unguarded, a missing element threw here and
            // aborted the whole function before the desktop row was ever touched.
            if (mobileCounter) {
                const ui = this.uiTranslations[this.currentLanguage] || {};
                const stepWord = ui['step-of'] || 'Step';
                mobileCounter.textContent = isForm
                    // "About You" is a three-field form, not one question. Show position
                    // in the flow instead of a made-up "Q1 / 1".
                    ? `${stepWord} ${currentGroupConfig.displayStep} / ${steps.length}`
                    : `Q${Math.min(answered + 1, totalInStep)} / ${totalInStep}`;
            }
            if (mobileProgressFill) {
                mobileProgressFill.style.width = `${isForm ? 0 : (answered / totalInStep) * 100}%`;
            }
        }

        if (!desktopContainer) return;

        // Driven by progressConfig itself. The old "questionGroups.length + 1" hardcoded
        // the assumption of exactly one static step, so a second progressSteps entry
        // would have silently dropped the last group's tab.
        const signature = steps.map(g => this.stepDomId(g.id)).join('|');
        if (desktopContainer.dataset.stepSignature !== signature) {
            desktopContainer.innerHTML = steps.map((group) => {
                const domId = this.stepDomId(group.id);
                return `
                    <div class="step-container" data-step-id="${domId}" role="listitem">
                      <div class="step-title"></div>
                      <div class="progress-bar-segment" role="progressbar"
                           aria-valuemin="0" aria-valuemax="100" aria-valuenow="0">
                          <div id="desktop-progress-fill-${domId}" class="progress-bar-fill"></div>
                      </div>
                    </div>`;
            }).join('');
            desktopContainer.dataset.stepSignature = signature;
            desktopContainer.setAttribute('role', 'list');
            desktopContainer.setAttribute('aria-label', 'Progress');
        }

        steps.forEach((group) => {
            const domId = this.stepDomId(group.id);
            const isCurrent = group.step === this.state.currentStep;
            const isCompleted = group.step < this.state.currentStep;
            const answers = this.state.allAnswers[group.key] || [];
            const qCount = group.totalQuestions || 1;

            let progress = 0;
            if (isCompleted) progress = 100;
            else if (isCurrent) progress = group.type === 'form' ? 0 : (answers.length / qCount) * 100;

            const container = desktopContainer.querySelector(`[data-step-id="${domId}"]`);
            if (!container) return;

            const fillElement = container.querySelector('.progress-bar-fill');
            const segment = container.querySelector('.progress-bar-segment');
            const titleElement = container.querySelector('.step-title');

            if (fillElement) fillElement.style.width = `${progress}%`;
            if (segment) {
                segment.setAttribute('aria-valuenow', String(Math.round(progress)));
                segment.setAttribute('aria-label', String(group.label));
            }
            if (titleElement) {
                // Keep the label in step with the model on every call, not just the
                // first, so switching language mid-questionnaire updates the tabs.
                if (titleElement.textContent.trim() !== String(group.label)) {
                    titleElement.textContent = group.label;
                }
            }
            container.classList.toggle('is-current', isCurrent);
            container.classList.toggle('is-complete', isCompleted);
            if (isCurrent) container.setAttribute('aria-current', 'step');
            else container.removeAttribute('aria-current');
        });
    }

    /** True when qIndex is the last question of the last group - i.e. answering it submits. */
    isFinalQuestion(group, qIndex) {
        const groups = this.config.questionGroups || [];
        const lastGroup = groups[groups.length - 1];
        return group === lastGroup && qIndex === (group.questions || []).length - 1;
    }

    renderQuestionGroup(group) {
        const container = document.getElementById('question-content');
        const navContainer = document.getElementById('next-button-container');
        container.innerHTML = '';
        navContainer.innerHTML = '';

        if (!this.state.allAnswers[group.key]) {
            this.state.allAnswers[group.key] = [];
        }

        const qIndex = this.state.allAnswers[group.key].length;
        if (qIndex >= group.questions.length) {
            this.showStep(this.state.currentStep + 1);
            return;
        }

        const q = group.questions[qIndex];
        const questionText = this.t(q.question);
        let optionsHTML = '';

        if (q.multiple) {
            optionsHTML = q.options.map((opt) => {
                const optText = this.t(opt.text);
                return `
                <label class="multi-option-card">
                    <input type="checkbox" class="multi-checkbox" value="${opt.text}" data-score="${opt.score}">
                    <span class="multi-label">${optText}</span>
                </label>
                `;
            }).join('');
            optionsHTML = `<div class="multi-select-container">${optionsHTML}</div>`;
            // The very last question of the very last group ends the questionnaire, so
            // the button says Submit rather than Next. data-i18n carries the chosen key
            // so the label still swaps correctly when the language is toggled.
            const key = this.isFinalQuestion(group, qIndex) ? 'btn-submit' : 'btn-next';
            navContainer.innerHTML = `<button type="button" class="next-btn" data-action="submit-multi-select" data-i18n="${key}">${this.uiTranslations[this.currentLanguage][key]}</button>`;
        } else {
            optionsHTML = q.options.map((opt) => {
                const optText = this.t(opt.text);
                return `
                <button class="option-button" data-action="answer-question"
                    data-group-key="${group.key}" data-question="${q.question}" 
                    data-text="${opt.text}" data-score="${opt.score}">
                    ${optText}
                </button>
                `;
            }).join('');
            optionsHTML = `<div class="options">${optionsHTML}</div>`;
        }

        container.innerHTML = `<h2>${questionText}</h2>${optionsHTML}`;
        if (q.multiple) {
            this.setupMultiSelectNoneLogic(container);
        }

        this.scrollToTopIfMobile();
        this.updateStepIndicators();
    }

    // Accurate age in completed years, accounting for month/day (not just year diff).
    calculateAge(dob) {
        if (!dob) return NaN;
        const today = new Date();
        const birth = new Date(dob);
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) age--;
        return age;
    }

    async validateUserInfo() {
        const name = document.getElementById('name').value.trim();
        const dob = document.getElementById('dob').value;
        const phone = document.getElementById('phone').value.trim();
        let isValid = true;

        document.getElementById('name-error').innerText = '';
        document.getElementById('age-error').innerText = '';
        document.getElementById('phone-error').innerText = '';

        if (!name) {
            document.getElementById('name-error').innerText = 'Please enter your name.';
            isValid = false;
        }
        if (!dob) {
            document.getElementById('age-error').innerText = 'Please enter your date of birth.';
            isValid = false;
        } else {
            const age = this.calculateAge(dob);
            if (age < 18) {
                document.getElementById('age-error').innerText = 'You must be at least 18.';
                isValid = false;
            }
        }
        if (!/^\d{10}$/.test(phone)) {
            document.getElementById('phone-error').innerText = 'Please enter a valid 10-digit phone number.';
            isValid = false;
        }

        if (!isValid) return;

        this.state.userInfo = { name, dob, phone, ...this.state.healthMetrics };

        if (!this.state.partialDocId) {
            const partialDocRef = this.db.collection('partial_submissions').doc();
            this.state.partialDocId = partialDocRef.id;

            localStorage.setItem(`partialDocId_${this.config.id}`, this.state.partialDocId);

            console.log("Attempting to create partial doc in 'partial_submissions' with ID:", this.state.partialDocId);
            try {
                await partialDocRef.set({
                    timestamp: firebase.firestore.FieldValue.serverTimestamp(),
                    name: name,
                    dob: dob,
                    phone: phone,
                    status: "incomplete",
                    reminderSent: false,
                    questionnaireId: this.config.id,
                    consent: this.readConsent(),
                    createdAt: new Date(), 
                    lastUpdated: new Date()
                });
                console.log("✅ Partial doc SUCCESSFULLY CREATED in 'partial_submissions'");
                if (typeof fbq === 'function') fbq('track', 'Contact');
            } catch (err) {
                console.error("ERROR creating partial doc:", err);
                console.error("Firebase Details:", {
                    project: window.firebaseConfig?.projectId,
                    db: !!this.db
                });
            }
        } else {
            // The language popup (or an earlier visit) already made this visitor's record:
            // complete it with the date of birth and any corrected name or phone, no second record.
            try {
                await this.db.collection('partial_submissions').doc(this.state.partialDocId).set({
                    name: name,
                    dob: dob,
                    phone: phone,
                    leadOnly: false,
                    stage: 'started',
                    consent: this.readConsent(),
                    lastUpdated: new Date()
                }, { merge: true });
            } catch (err) {
                console.error("ERROR updating partial doc:", err);
            }
            // From here the record has real progress, so a later visit may offer to resume it.
            try { localStorage.removeItem(this.leadOnlyKey()); } catch (e) { /* private mode */ }
        }

        const metricsSection = document.getElementById('metrics-section');
        if (metricsSection) {
            this.switchForm(false);
        } else {
            this.state.userInfo.age = this.calculateAge(dob);
            this.showStep(3);
        }
        this.persistData();
        this.saveLocalState();
    }

    validateHealthMetrics() {
        const h = parseFloat(document.getElementById('height').value.trim());
        const cw = parseFloat(document.getElementById('currentWeight').value.trim());
        const tw = parseFloat(document.getElementById('targetWeight').value.trim());
        let isValid = true;

        document.getElementById('height-error').innerText = '';
        document.getElementById('weight-error').innerText = '';
        document.getElementById('targetWeight-error').innerText = '';

        if (!h || h < 100 || h > 250) {
            document.getElementById('height-error').innerText = 'Enter a realistic height (100-250 cm).';
            isValid = false;
        }
        if (!cw || cw < 20 || cw > 300) {
            document.getElementById('weight-error').innerText = 'Enter a valid current weight (min 20kg).';
            isValid = false;
        }
        if (!tw || tw < 20 || tw > 300) {
            document.getElementById('targetWeight-error').innerText = 'Enter a valid target weight.';
            isValid = false;
        }
        if (isValid && tw >= cw) {
            document.getElementById('targetWeight-error').innerText = 'Target weight must be less than current weight.';
            isValid = false;
        }

        if (!isValid) return;

        const bmi = cw / ((h / 100) ** 2);
        const age = this.calculateAge(this.state.userInfo.dob);

        this.state.healthMetrics = {
            height: h,
            currentWeight: cw,
            targetWeight: tw,
            bmi: parseFloat(bmi.toFixed(1)),
        };

        this.state.userInfo = { ...this.state.userInfo, ...this.state.healthMetrics, age };
        this.saveLocalState();
        this.showStep(3);
    }

    handleAnswer(dataset) {
        const { groupKey, question, text, score } = dataset;
        const answerExists = this.state.allAnswers[groupKey].some(a => a.question === question);
        if (answerExists) {
            this.state.allAnswers[groupKey].pop();
        }

        this.state.allAnswers[groupKey].push({
            question,
            text,
            score: parseInt(score, 10),
        });

        const currentGroup = this.config.questionGroups.find((g) => g.key === groupKey);
        this.renderQuestionGroup(currentGroup);
        this.persistData();
        this.saveLocalState();
    }

    handleMultiSelectSubmit() {
        const group = this.config.questionGroups.find((g) => g.step === this.state.currentStep);
        const container = document.getElementById('question-content');
        const checkboxes = container.querySelectorAll('input[type=checkbox]:checked');
        const nextButton = document.querySelector('[data-action="submit-multi-select"]');

        if (checkboxes.length === 0) {
            this.showNonBlockingMessage('Please select at least one option.');
            return;
        }

        if (nextButton) nextButton.disabled = true;

        let totalScore = 0;
        let selectedTexts = [];
        let hasNone = false;

        checkboxes.forEach((cb) => {
            if (String(cb.value).toLowerCase().trim() === 'none') {
                hasNone = true;
            } else {
                selectedTexts.push(cb.value);
                totalScore += parseInt(cb.dataset.score, 10);
            }
        });

        if (hasNone || selectedTexts.length === 0) {
            selectedTexts = ['None'];
            totalScore = 0;
        }

        // Take the question from the CONFIG, never from the rendered <h2>.
        //
        // The heading on screen is translated, so a Hindi visitor was storing the
        // Devanagari question into allAnswers - and from there into Firestore, the
        // CRM and the PDF. It also silently broke scoring: causeMapping and
        // futureRisksMapping are keyed by the English question, so those lookups
        // missed and the report came back with fewer causes and risks than the
        // same answers produce in English.
        //
        // Single-select already does this correctly via data-question; this is the
        // same index renderQuestionGroup uses to pick the question it drew.
        const qIndex = this.state.allAnswers[group.key].length;
        const askedQuestion = (group.questions || [])[qIndex];

        // No DOM fallback on purpose: the heading is the translated string, so
        // falling back to it would reintroduce exactly the bug this avoids. The
        // index always resolves (renderQuestionGroup drew from it), and if it
        // somehow does not, an obviously synthetic English label is still far
        // better in the backend than Devanagari.
        this.state.allAnswers[group.key].push({
            question: askedQuestion ? askedQuestion.question : `${group.key} question ${qIndex + 1}`,
            text: selectedTexts,
            score: totalScore,
        });

        if (nextButton) nextButton.disabled = false;
        this.renderQuestionGroup(group);
        this.persistData();
        this.saveLocalState();
    }

    prevQuestion() {
        const currentGroup = this.config.questionGroups.find((g) => g.step === this.state.currentStep);
        const firstQuestionStep = this.config.questionGroups[0]?.step;

        if (!currentGroup) {
            const lastQuestionGroup = this.config.questionGroups[this.config.questionGroups.length - 1];
            const resultsStep = lastQuestionGroup ? lastQuestionGroup.step + 1 : 2;

            if (this.state.currentStep === resultsStep || this.state.currentStep === 99) {
                // Same rule as stepping back into any earlier group: pop the last
                // answer so a question is actually shown. Without the pop the group
                // reads as complete and renderQuestionGroup skips straight forward
                // again - which re-ran finishQuestionnaire and its loader.
                const last = this.state.allAnswers[lastQuestionGroup.key];
                if (last && last.length) last.pop();
                this.showStep(lastQuestionGroup.step);
            } else if (this.state.currentStep > 1) {
                this.showStep(this.state.currentStep - 1);
            }
            return;
        }

        const answeredQuestions = this.state.allAnswers[currentGroup.key];
        if (answeredQuestions.length > 0) {
            answeredQuestions.pop();
            this.renderQuestionGroup(currentGroup);
        } else if (this.state.currentStep > firstQuestionStep) {
            // First question of a non-first group: pop the previous group's
            // last answer so its last question is re-rendered. Without this,
            // renderQuestionGroup sees the prev group fully answered and
            // immediately advances forward again, trapping the user.
            const prevStep = this.state.currentStep - 1;
            const prevGroup = this.config.questionGroups.find((g) => g.step === prevStep);
            if (prevGroup && (this.state.allAnswers[prevGroup.key]?.length || 0) > 0) {
                this.state.allAnswers[prevGroup.key].pop();
            }
            this.showStep(prevStep);
        } else {
            this.showStep(2);
        }
        this.persistData();
    }

    scrollToTopIfMobile() {
        if (window.innerWidth < 768) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    }

    async finishQuestionnaire() {
        // One full run of the loader GIF (150 frames, measured from its frame delays).
        this.showLoader(QuestionnaireEngine.GIF_LOOP_MS);

        // Failsafe watchdog: if anything below stalls (slow network, throw in setTimeout
        // chain, hung Firestore retry), the loader is force-hidden after 25s with a
        // visible message instead of trapping the user on the spinner forever.
        const watchdog = setTimeout(() => {
            console.error('finishQuestionnaire: watchdog fired (25s)');
            this.hideLoader(true);
            this.showNonBlockingMessage('Network seems slow. Please check your connection and try again.');
        }, 25000);

        try {
            // All three of these are sync user code from the config. A throw here used
            // to bubble out of the setTimeout caller and silently strand the loader.
            this.state.healthScore = this.config.calculateScore(this.state.allAnswers, this.state.userInfo, this.config);
            this.state.recommendedProducts = this.config.productRules(this.state.healthScore, this.state.allAnswers, this.config.productDatabase, this.state.userInfo, this.config);
            this.state.results = this.config.resultRules(this.state.healthScore, this.state.allAnswers, this.config, this.state.userInfo);
            this.state.reportDate = new Date().toLocaleDateString('en-GB').replace(/\//g, '-');

            const saveSubmission = this.config.saveSubmission;
            if (typeof saveSubmission !== 'function') {
                throw new Error('Configuration missing saveSubmission function.');
            }

            // Race the Firestore write against a 15s timeout. On flaky mobile networks
            // the SDK retries indefinitely without surfacing an error.
            const finalDocId = await Promise.race([
                saveSubmission(this.state, this.db, this.config),
                new Promise((_, reject) => setTimeout(() => reject(new Error('save_timeout')), 15000)),
            ]);
            this.state.finalDocId = finalDocId;

            // Fire-and-forget; failures here must not block the report from showing.
            try {
                fetch("https://script.google.com/macros/s/AKfycbwYNLb__I57oyfPeqVwl7xd-IW5m5avDt0G3PhDIPaji3ztUTl9OgnQXJDeGcVB8Kto/exec", {
                    method: "POST",
                    headers: { "Content-Type": "text/plain;charset=utf-8" },
                    body: JSON.stringify({
                        type: "completed",
                        id: finalDocId,
                        name: this.state.userInfo.name,
                        phone: this.state.userInfo.phone,
                        score: this.state.healthScore,
                        category: this.state.results.issueTitle,
                        recommendedProducts: this.state.recommendedProducts.filter(p => p.active).map(p => p.name)
                    })
                }).catch(err => console.warn('Sheets log failed (non-fatal):', err));
            } catch (err) { console.warn('Sheets log failed (non-fatal):', err); }

            try {
                const docRef = this.db.collection('questionnaire_submissions').doc(finalDocId);
                await docRef.collection('whatsapp_requests').add({
                    status: 'pending',
                    requestedAt: firebase.firestore.FieldValue.serverTimestamp(),
                    message: `User completed ${this.config.id}`,
                    sent: false,
                });
            } catch (err) { console.warn('whatsapp_requests write failed (non-fatal):', err); }

            if (this.state.partialDocId) {
                try {
                    await this.db.collection('partial_submissions').doc(this.state.partialDocId).delete();
                    localStorage.removeItem(`partialDocId_${this.config.id}`);
                    this.clearLead();
                    this.state.partialDocId = null;
                } catch (e) { console.warn('partial cleanup failed (non-fatal):', e); }
            }

            if (typeof fbq === 'function') fbq('track', 'CompleteRegistration');

            this.hideLoader();

            // Mark as terminal results step to skip 'Thank You' card on refresh
            this.state.currentStep = 99;
            this.saveLocalState();

            this.renderResults();

            try {
                localStorage.setItem(`completed_report_${this.config.id}`, JSON.stringify(this.state));
            } catch (e) { console.warn('completed_report save failed:', e); }

            const btn = document.getElementById('show-previous-btn');
            if (btn) btn.style.display = 'block';

            const questionnaireEl = document.getElementById('questionnaire');
            if (questionnaireEl) questionnaireEl.classList.add('full-screen-results');

            const stepQuestionEl = document.getElementById('step-question');
            if (stepQuestionEl) stepQuestionEl.classList.remove('active');

            const resultPageEl = document.getElementById('result-page');
            if (resultPageEl) resultPageEl.classList.add('active');

            window.scrollTo({ top: 0, behavior: 'smooth' });
        } catch (e) {
            console.error('finishQuestionnaire failed:', e);
            this.hideLoader(true);
            const msg = e && e.message === 'save_timeout'
                ? 'Could not reach our servers. Please check your connection and try again.'
                : 'Could not generate report. Please try again in a moment.';
            this.showNonBlockingMessage(msg);
        } finally {
            clearTimeout(watchdog);
        }
    }

    handleShowPreviousReport() {
        const data = localStorage.getItem(`completed_report_${this.config.id}`);
        if (!data) return;

        this.showLoader();
        setTimeout(() => {
            try {
                const savedState = JSON.parse(data);
                this.state = savedState;
                this.renderResults();
                this.hideLoader();
                this.showStep(99); // Magic number for results
            } catch (e) {
                console.error("Error loading previous report:", e);
                this.hideLoader(true);
                this.showNonBlockingMessage("Could not load previous report.");
            }
        }, 1500); // Reduced from 2500ms for better UX
    }

    renderResults() {
        console.log("--- renderResults() started ---");
        // Version 3.5 - High Reliability Sync
        const lang = this.currentLanguage || 'en';
        console.log("Current Language:", lang);
        
        const langData = this.uiTranslations[lang];
        if (!langData) {
            console.error("renderResults: No langData found for", lang);
            return;
        }
        
        // Final sanity check: ensuring the engine's internal state matches the sync language
        this.currentLanguage = lang;
        this.updateStaticUI();
        this.updateLanguageToggle();

        // Dynamic result re-calculation
        if (typeof this.config.resultRules === 'function') {
             this.state.results = this.config.resultRules(this.state.healthScore, this.state.allAnswers, this.config, this.state.userInfo);
        }

        // Safety: Hide step indicators
        const desktopSteps = document.getElementById('desktop-steps');
        const mobileSteps = document.getElementById('mobile-step-indicator');
        if (desktopSteps) desktopSteps.style.display = 'none';
        if (mobileSteps) mobileSteps.style.display = 'none';

        const userNameEl = document.getElementById('user-name');
        const userConcernEl = document.getElementById('user-concern');
        const reportDateEl = document.getElementById('report-date');
        const conditionTextEl = document.getElementById('condition-text');
        const issueHeaderEl = document.getElementById('issue-header');
        const conditionDetailsEl = document.getElementById('condition-details');

        const rawName = this.state.userInfo.name || "Patient";
        const displayName = rawName;

        if (userNameEl) userNameEl.innerText = displayName;

        // Populate Age and Category
        const userAgeEl = document.getElementById('user-age');
        const userCategoryEl = document.getElementById('user-category');
        
        if (userAgeEl && this.state.userInfo.dob) {
            userAgeEl.innerText = this.calculateAge(this.state.userInfo.dob);
        }
        
        if (userCategoryEl) {
            // Was a hardcoded English map keyed by config.id, which silently overrode
            // the per-quiz 'category' string and left the report's Category field in
            // English however the rest of the page was rendered.
            const langData = this.uiTranslations[this.currentLanguage] || {};
            userCategoryEl.innerText = langData.category || this.config.title || 'Health Assessment';
        }
        
        // Dynamic labels from results
        // issueTitle is assembled by concatenation inside calculateScore -
        // "Obese class 1 + Metabolic Dysfunction + Hypertension" - so it exists nowhere
        // in any config and can never be a catalogue key on its own. Translate the
        // pieces and rejoin; anything missing falls back to English by itself.
        const displayIssueTitle = this.tJoined(this.state.results.issueTitle);
        const displayConditionHTML = this.state.results.conditionTextHTML;

        if (userConcernEl) userConcernEl.innerText = displayIssueTitle;
        if (issueHeaderEl) issueHeaderEl.innerText = displayIssueTitle;
        // The diagnosis sentence carries {bmi}-style placeholders so the sentence
        // itself stays a fixed, translatable string; the numbers are substituted after
        // translation. Interpolating first would make every BMI its own unique string
        // and no catalogue key could ever match.
        const fillConditionVars = (html) => {
            const vars = this.state.results.conditionVars;
            if (!vars) return html;
            return String(html).replace(/\{(\w+)\}/g, (whole, key) => {
                if (!(key in vars)) return whole;
                const value = vars[key];
                return (typeof value === 'string' && /[A-Za-z]/.test(value)) ? this.t(value) : value;
            });
        };
        const conditionHTML = this.parseMarkdown(fillConditionVars(this.t(displayConditionHTML)));
        if (conditionTextEl) conditionTextEl.innerHTML = conditionHTML;
        if (conditionDetailsEl) conditionDetailsEl.innerHTML = conditionHTML;

        const date = this.state.reportDate || new Date().toLocaleDateString('en-GB').replace(/\//g, '-');
        console.log("Syncing Report Date:", date);
        
        // Target both class and ID for maximum reliability
        const dateElements = document.querySelectorAll('.report-date-val, #report-date');
        dateElements.forEach(el => {
            el.innerText = date;
        });

        const riskLevelEl = document.getElementById('risk-level') || document.getElementById('risk-level-badge');
        console.log("riskLevelEl found:", !!riskLevelEl);
        if (riskLevelEl && typeof this.config.getRiskType === 'function') {
            const riskKey = this.config.getRiskType(this.state.healthScore);
            // getRiskType returns "High Risk"; the table is keyed 'high-risk'. Without
            // this slugify the lookup always missed and the badge fell back to the raw
            // English key on every quiz, in every language.
            const riskSlug = String(riskKey).trim().toLowerCase().replace(/\s+/g, '-');
            const riskTypeLabel = langData[riskSlug] || langData[riskKey] || riskKey;
            riskLevelEl.innerText = riskTypeLabel;
            riskLevelEl.style.color = this.getScoreColor(this.state.healthScore);
        }

        const riskContainer = document.getElementById('future-risk-tags');
        if (riskContainer) riskContainer.innerHTML = '';
        
        // Premium Risk Card Mapper (Icon, Description, Severity, Timeline)
        const riskMetadata = {
            'loss of libido': { icon: '🧬', desc: 'Reduced sexual desire and hormonal imbalance may gradually affect intimacy and confidence.', severity: 'Moderate', timeline: '3–6 Months', class: 'mod-severity' },
            'erectile dysfunction': { icon: '⚡', desc: 'Escalation to secondary conditions due to psychological stress and vascular fatigue.', severity: 'High', timeline: 'Progressive', class: 'high-severity' },
            'relationship strain': { icon: '👥', desc: 'Communication gaps, stress, and emotional frustration may affect relationship quality.', severity: 'Moderate', timeline: 'Gradual', class: 'mod-severity' },
            'stress': { icon: '🧠', desc: 'Persistent performance anxiety can negatively impact confidence and mental wellbeing.', severity: 'High', timeline: 'Long-term', class: 'high-severity' },
            'confidence': { icon: '🛡️', desc: 'Lower self-esteem and increased performance anxiety over time if left unaddressed.', severity: 'Moderate', timeline: '3-6 Months', class: 'mod-severity' },
            'vascular': { icon: '🩸', desc: 'Untreated issues may indicate worsening blood circulation or neurological complications.', severity: 'High', timeline: 'Progressive', class: 'high-severity' }
        };

        if (riskContainer && this.state.results && this.state.results.futureRisks) {
            this.state.results.futureRisks.forEach((risk) => {
                const riskText = risk.en || risk.text || risk;
                const lowerRiskText = riskText.toLowerCase();
                
                // Find metadata or use default
                let meta = { icon: '⚠️', desc: 'Potential long-term impact on overall health and quality of life.', severity: 'Moderate', timeline: 'Gradual', class: 'mod-severity' };
                for (const key in riskMetadata) {
                    if (lowerRiskText.includes(key)) {
                        meta = riskMetadata[key];
                        break;
                    }
                }

                riskContainer.innerHTML += `
                    <div class="intelligence-risk-card ${meta.class}">
                        <h4>${this.t(riskText)}</h4>
                    </div>
                `;
            });
        }

        const mainTimelineTitle = document.querySelector('.results-timeline h3');
        const timelineContainer = document.getElementById('condition-timeline-container');
        if (timelineContainer) {
            timelineContainer.innerHTML = '';
            const timelineData = this.state.results ? this.state.results.timelineData : null;

            if (mainTimelineTitle && langData['timeline-goal']) {
                mainTimelineTitle.innerHTML = langData['timeline-goal'];
            }

            if (timelineData && timelineData.general) {
                const mergedTimeline = {};
                timelineData.general.forEach((item) => {
                    if (!mergedTimeline[item.month]) {
                        mergedTimeline[item.month] = { month: item.month, general: '', parts: null, extras: [] };
                    }
                    mergedTimeline[item.month].general = item.timelineDesc;
                    // Some quizzes assemble a month out of several fragments. Translate
                    // each fragment and join, since the joined sentence is built at
                    // runtime and can never be a catalogue key on its own.
                    mergedTimeline[item.month].parts = Array.isArray(item.timelineParts) ? item.timelineParts : null;
                });

                let timelineHTML = '<div class="timeline-months">';
                const months = Object.keys(mergedTimeline).sort((a, b) => {
                    let numA = parseInt(a.match(/\d+/)?.[0] || 0);
                    let numB = parseInt(b.match(/\d+/)?.[0] || 0);
                    return numA - numB;
                });

                months.forEach((monthKey, index) => {
                    const data = mergedTimeline[monthKey];
                    const extrasHTML = (data.extras || []).map((desc) => `<p class="extra-desc">${this.t(desc)}</p>`).join('');
                    const displayMonth = this.t(data.month);
                    timelineHTML += `
                        <div class="month-box">
                            <div class="month-icon">
                                <img src="https://cdn.shopify.com/s/files/1/0924/5687/8383/files/timeline.webp?v=1774248748" alt="${displayMonth}" />
                            </div>
                            <h4>${displayMonth}</h4>
                            <p class="general-desc">${this.joinTimelineParts(data)}</p>
                            ${extrasHTML}
                        </div>
                    `;
                    if (index < months.length - 1) timelineHTML += '<div class="line"></div>';
                });

                timelineHTML += '</div>';
                timelineContainer.innerHTML = timelineHTML;
            }
        }

        this.animateScore(this.state.healthScore);

        const productList = document.getElementById('product-list');
        if (!productList) return;
        
        let total = 0;
        let totalMRP = 0;
        productList.innerHTML = '';
        const activeProducts = (this.state.recommendedProducts || []).filter(p => p.active);

        activeProducts.forEach((product) => {
            const hasDiscount = product.regularPrice > product.salePrice;
            const productDiscount = hasDiscount ? Math.round(((product.regularPrice - product.salePrice) / product.regularPrice) * 100) : 0;
            const currencySymbol = langData['currency-symbol'] || 'Rs.';
            const oldPriceHTML = hasDiscount ? `<span class="old-price">${currencySymbol}${product.regularPrice}</span>` : '';
            const discountBadgeHTML = hasDiscount ? `<div class="prod-discount-tag">${productDiscount}% ${langData["off-label"] || "OFF"}</div>` : '';
            
            productList.innerHTML += `
                <div class="product-card" data-action="open-product-modal" 
                    data-name="${product.name}" 
                    data-description="${product.description || ''}" 
                    data-price="${currencySymbol}${product.salePrice}" data-image="${product.image}">
                    ${discountBadgeHTML}
                    <img src="${product.image}" alt="${product.name}">
                    <div class="product-name">${product.name}</div>
                    <div class="price-section">
                        ${oldPriceHTML}
                        <span class="new-price">${currencySymbol}${product.salePrice}</span>
                    </div>
                </div>
            `;
            total += product.salePrice;
            totalMRP += product.regularPrice || product.salePrice;
        });

        const finalCurrency = langData['currency-symbol'] || 'Rs.';
        
        // Coupon logic: Extra 10% off on selling price (Informational for now)
        const couponDiscount = Math.round(total * 0.10);
        const finalTotal = total; // User requested to not subtract the 10% discount from the final total here

        const mrpEl = document.getElementById('total-mrp');
        const prodDiscountEl = document.getElementById('product-discount-val');
        const couponDiscountEl = document.getElementById('coupon-discount-val');
        const totalPayableEl = document.getElementById('total-amount');

        if (mrpEl) mrpEl.textContent = finalCurrency + totalMRP;
        if (prodDiscountEl) prodDiscountEl.textContent = `-${finalCurrency}${totalMRP - total}`;
        if (couponDiscountEl) couponDiscountEl.textContent = `-${finalCurrency}${couponDiscount}`;
        if (totalPayableEl) totalPayableEl.textContent = finalCurrency + finalTotal;

        const floatingTotal = document.getElementById('floating-total-val');
        if (floatingTotal) floatingTotal.textContent = finalTotal;

        this.renderUGCContent();
        this.initDynamicHeightSync();
    }

    async loadState() {
        const docId = localStorage.getItem(`partialDocId_${this.config.id}`);
        if (!docId) return;

        // A record the language popup made holds only a name and phone, so there is nothing
        // to resume: keep it (About you will prefill and complete it) and skip the prompt.
        if (localStorage.getItem(this.leadOnlyKey())) {
            const lead = this.readLead();
            this.state.partialDocId = docId;
            if (lead) this.state.userInfo = Object.assign({}, this.state.userInfo, { name: lead.name, phone: lead.phone });
            return;
        }

        const shouldResume = await new Promise((resolve) => {
            this.showResumeModal(
                "Welcome back!",
                "Do you want to resume your previous session?",
                "Resume",
                "Restart",
                (choice) => resolve(choice)
            );
        });

        if (shouldResume) {
            try {
                const docSnap = await this.db.collection('partial_submissions').doc(docId).get();
                if (docSnap.exists) {
                    const loadedState = docSnap.data();
                    const oldAllAnswers = this.state.allAnswers;
                    this.state = { ...this.state, ...loadedState };
                    this.state.allAnswers = { ...oldAllAnswers, ...loadedState.allAnswers };

                    this.config.questionGroups.forEach((group) => {
                        if (!this.state.allAnswers[group.key]) this.state.allAnswers[group.key] = [];
                    });

                    const setVal = (id, val) => {
                        const el = document.getElementById(id);
                        if (el) el.value = val || '';
                    };

                    setVal('name', this.state.userInfo.name);
                    setVal('dob', this.state.userInfo.dob);
                    setVal('phone', this.state.userInfo.phone);
                    setVal('height', this.state.healthMetrics.height);
                    setVal('currentWeight', this.state.healthMetrics.currentWeight);
                    setVal('targetWeight', this.state.healthMetrics.targetWeight);

                    this.showStep(this.state.currentStep);
                } else {
                    localStorage.removeItem(`partialDocId_${this.config.id}`);
                    this.clearLead();
                    this.showStep(1);
                }
            } catch (e) {
                console.error('Error loading state:', e);
                this.showStep(1);
            }
        } else {
            try { await this.db.collection('partial_submissions').doc(docId).delete(); } catch (e) { }
            localStorage.removeItem(`partialDocId_${this.config.id}`);
            this.resetState();
            this.showStep(1);
        }
    }

    setupMultiSelectNoneLogic(container) {
        const checkboxes = container.querySelectorAll('.multi-checkbox');
        const exclusiveKeywords = ['none', 'no'];
        const exclusiveCheckboxes = Array.from(checkboxes).filter(cb => exclusiveKeywords.includes(String(cb.value).toLowerCase().trim()));

        if (exclusiveCheckboxes.length === 0) return;

        checkboxes.forEach(checkbox => {
            checkbox.addEventListener('change', (e) => {
                const isExclusive = exclusiveKeywords.includes(String(e.target.value).toLowerCase().trim());
                if (isExclusive && e.target.checked) {
                    checkboxes.forEach(cb => { if (cb !== e.target) cb.checked = false; });
                } else if (!isExclusive && e.target.checked) {
                    exclusiveCheckboxes.forEach(ecb => ecb.checked = false);
                }
            });
        });
    }

    showResumeModal(title, text, confirmText, cancelText, callback) {
        let modal = document.getElementById('resume-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'resume-modal';
            modal.className = 'modal';
            modal.style.display = 'flex';
            modal.innerHTML = `
                <div class="modal-content">
                    <h3 style="margin-top: 0;"><span style="color: #4364f7; margin-right: 10px;">👋</span>${title}</h3>
                    <p>${text}</p>
                    <div class="modal-actions">
                        <button id="resume-cancel">${cancelText}</button>
                        <button id="resume-confirm">${confirmText}</button>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);
            document.getElementById('resume-confirm').onclick = () => { modal.style.display = 'none'; callback(true); };
            document.getElementById('resume-cancel').onclick = () => { modal.style.display = 'none'; callback(false); };
        }
        modal.style.display = 'flex';
    }

    async persistData() {
        if (!this.state.partialDocId) return;
        const docRef = this.db.collection('partial_submissions').doc(this.state.partialDocId);
        const dataToSave = { ...this.state, lastUpdated: new Date() };

        delete dataToSave.config;
        delete dataToSave.results;
        delete dataToSave.healthScore;

        try {
            await docRef.set(dataToSave, { merge: true });
        } catch (e) {
            console.error('Error persisting partial data:', e);
        }
    }

    saveLocalState() {
        try {
            const stateToSave = { ...this.state };
            // Ensure we don't save massive config objects
            delete stateToSave.config;
            localStorage.setItem(`active_session_state_${this.config.id}`, JSON.stringify(stateToSave));
            
            // Also check for legacy "previous report" button
            const prevReport = localStorage.getItem(`completed_report_${this.config.id}`);
            const btn = document.getElementById('show-previous-btn');
            if (prevReport && btn) btn.style.display = 'block';
        } catch (e) {
            console.error("Error saving local state:", e);
        }
    }

    /**
     * @param {number} minMs Keep the overlay up at least this long, so the GIF is
     *   never cut off mid-loop when the work finishes fast. A slower fetch simply
     *   takes longer - the minimum is a floor, not a delay added on top.
     */
    showLoader(minMs = 0) {
        const loader = document.getElementById('loader');
        if (!loader) return;
        this.loaderShownAt = Date.now();
        this.loaderMinMs = minMs;
        loader.classList.remove('fade-out');
        loader.style.display = 'flex';
        document.body.style.overflow = 'hidden';
    }

    hideLoader(instant = false) {
        const loader = document.getElementById('loader');
        if (!loader) return;

        // Honour the minimum set by showLoader. Errors and the watchdog pass
        // instant:true so a failure is never held behind a 5s animation.
        if (!instant && this.loaderMinMs) {
            const remaining = this.loaderMinMs - (Date.now() - this.loaderShownAt);
            if (remaining > 0) {
                this.loaderMinMs = 0;
                setTimeout(() => this.hideLoader(), remaining);
                return;
            }
        }
        this.loaderMinMs = 0;

        // Ensure the page is at the top when revealing content
        window.scrollTo(0, 0);

        if (instant) {
            loader.style.display = 'none';
            loader.classList.add('fade-out');
            document.body.style.overflow = 'auto';
            return;
        }

        loader.classList.add('fade-out');

        // Apply fade-in to the active questionnaire content
        const activeContainer = document.querySelector('.step.active') || document.getElementById('result-page');
        if (activeContainer) {
            activeContainer.classList.add('fade-in-content');
        }

        setTimeout(() => {
            loader.style.display = 'none';
            document.body.style.overflow = 'auto';
        }, 800); // Matches the 0.8s CSS transition
    }
    closeModal(target) {
        const modal = target.closest('.modal');
        if (modal) modal.style.display = 'none';
    }

    // ── Leave-the-quiz reminder ──────────────────────────────────────────────
    // The quiz is a single page, so the phone/browser Back button leaves it
    // entirely. Once someone is past the welcome screen we add one history entry:
    // Back pops that entry instead of leaving, and we show a reminder with a
    // research fact for this quiz. Desktop also gets it when the mouse heads for
    // the tab bar. At most once per visit (sessionStorage), never on the welcome
    // or results screens, and "Leave anyway" always lets them go in one tap.
    exitPromptKey() { return 'su_exit_prompt_' + this.config.id; }

    exitPromptUsed() {
        try { return !!sessionStorage.getItem(this.exitPromptKey()); } catch (e) { return false; }
    }

    quizInProgress() {
        const groups = this.config.questionGroups;
        const resultsStep = groups.length ? groups[groups.length - 1].step + 1 : 2;
        const s = this.state.currentStep;
        const loader = document.getElementById('loader');
        return s >= 2 && s < resultsStep && !(loader && loader.style.display === 'flex');
    }

    armExitGuard() {
        if (this.exitGuardArmed || this.exitPromptUsed() || !this.quizInProgress()) return;
        history.pushState({ suExitGuard: true }, '');
        this.exitGuardArmed = true;
    }

    setupExitGuard() {
        window.addEventListener('popstate', () => {
            if (!this.exitGuardArmed) return;
            this.exitGuardArmed = false; // this Back press used up our entry
            if (this.quizInProgress() && !this.exitPromptUsed()) this.showExitPrompt('back');
            else history.back(); // finished or already reminded: complete the Back press
        });
        if (window.matchMedia && window.matchMedia('(pointer: fine)').matches) {
            document.addEventListener('mouseout', (e) => {
                if (!e.relatedTarget && e.clientY <= 0 && this.quizInProgress() && !this.exitPromptUsed()) {
                    this.showExitPrompt('exit-intent');
                }
            });
        }
        // Covers a resumed session, where showStep ran on page load without a tap.
        document.addEventListener('click', () => setTimeout(() => this.armExitGuard(), 0));
    }

    showExitPrompt(trigger) {
        try { sessionStorage.setItem(this.exitPromptKey(), trigger); } catch (e) { /* private mode */ }
        const ui = this.uiTranslations[this.currentLanguage] || this.uiTranslations.en;
        const here = this.progressConfig.find((p) => p.step === this.state.currentStep);
        const total = this.progressConfig.length;
        const done = here ? here.displayStep - 1 : 0; // whole steps already finished
        const left = Math.max(1, total - done);
        // Bar = finished steps plus the share of the current step's questions answered.
        const group = here && this.config.questionGroups.find((g) => g.step === here.step);
        const inStep = group && group.questions.length
            ? Math.min(1, (this.state.allAnswers[group.key] || []).length / group.questions.length) : 0;
        const pct = Math.max(6, Math.round(Math.min(1, (done + inStep) / total) * 100));
        const title = (left === 1 ? ui['exit-title-one'] : ui['exit-title-many']).replace('{n}', left);

        let modal = document.getElementById('exit-modal');
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'exit-modal';
            modal.className = 'modal';
            document.body.appendChild(modal);
        }
        modal.innerHTML = `
            <div class="modal-content" role="dialog" aria-modal="true" aria-labelledby="exit-tag">
                <p class="exit-steps">${title}</p>
                <div class="exit-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><span></span></div>
                <p class="exit-tag" id="exit-tag"><span>${ui['exit-head']}</span> ${ui['exit-rest'] || ''}</p>
                <button type="button" class="exit-stay">${ui['exit-stay']}</button>
                <button type="button" class="exit-leave">${ui['exit-leave']}</button>
            </div>`;
        modal.style.display = 'flex';
        // Grow the bar from empty once painted, so it visibly fills to where they are.
        const fill = modal.querySelector('.exit-bar span');
        requestAnimationFrame(() => requestAnimationFrame(() => { fill.style.width = pct + '%'; }));

        const close = (choice) => {
            modal.style.display = 'none';
            this.logExitPrompt(trigger, choice);
            if (choice === 'leave' && trigger === 'back') history.back();
        };
        modal.querySelector('.exit-stay').onclick = () => close('stay');
        modal.querySelector('.exit-leave').onclick = () => close('leave');
        modal.onclick = (e) => { if (e.target === modal) close('stay'); };
        modal.querySelector('.exit-stay').focus();
        this.logExitPrompt(trigger, 'shown');
    }

    // Recorded on the visitor's partial_submissions doc as exitPrompt.{trigger, step,
    // shownAt, stayAt | leaveAt}. Nothing before "About You", as no doc exists yet.
    logExitPrompt(trigger, choice) {
        const id = this.state.partialDocId;
        if (!this.db || !id) return;
        // ponytail: fire-and-forget, so a leaveAt write can be cut off by the page
        // navigating away. shownAt without stayAt still counts those people as leavers.
        this.db.collection('partial_submissions').doc(id).set({
            exitPrompt: { trigger, step: this.state.currentStep, [choice + 'At']: new Date() }
        }, { merge: true }).catch(() => {});
    }

    renderUGCContent() {
        // ─── TWEAKABLE ────────────────────────────────────
        const UGC_AUTO_SCROLL = false; // Disabled as requested
        const UGC_AUTO_SCROLL_MS = 3200;
        // ─────────────────────────────────────────────────
        const ugcContainer = document.getElementById('ugc-content');
        if (!ugcContainer) return;

        // Limit to 3 videos, supporting both YouTube IDs and direct .mp4 Shopify links
        const VIDEO_SOURCES = [
            '68SbZuINym0', 
            'EyvZLDLxFYU', 
            'i_lfAg9o4HA',
            'https://cdn.shopify.com/videos/c/o/v/7d18a270f4494242b7379ef07b97ee51.mp4',
            'https://cdn.shopify.com/videos/c/o/v/66949ab80f554a369d0cecd80a15ae7f.mp4',
            'https://cdn.shopify.com/videos/c/o/v/f851c6047a4d499e925d4b5a867163d9.mp4',
            'https://cdn.shopify.com/videos/c/o/v/28bcf5d173d54cf49d5dd4cc5592aece.mp4'
        ];
        const ui = this.uiTranslations[this.currentLanguage] || {};
        const ugcVerified = ui['ugc-verified'] || "Verified";
        const ugcAlt = ui['ugc-alt'] || "Customer Review";
        const slidesHTML = VIDEO_SOURCES.map(src => {
            const isMp4 = src.includes('.mp4');
            const dataSrc = isMp4 ? src : `https://www.youtube.com/embed/${src}`;
            const thumbSrc = isMp4 ? '' : `https://i.ytimg.com/vi/${src}/maxresdefault.jpg`;
            const thumbFallback = isMp4 ? '' : `https://i.ytimg.com/vi/${src}/hqdefault.jpg`;
            
            return `
            <div class="ugc-slide ugc-slide-lite" data-action="load-youtube" data-src="${dataSrc}" data-type="${isMp4 ? 'mp4' : 'youtube'}">
                ${isMp4 ? 
                    `<video class="ugc-thumbnail lazy-video" data-src="${src}#t=0.1" preload="none" muted playsinline style="object-fit: cover; width: 100%; height: 100%; background: #222;"></video>` 
                    : 
                    `<img class="ugc-thumbnail" src="${thumbSrc}" onerror="this.src='${thumbFallback}'" alt="${ugcAlt}" loading="lazy">`
                }
                <div class="ugc-slide-gradient"></div>
                <div class="play-button">
                    <svg viewBox="0 0 24 24" fill="white" width="28" height="28"><path d="M8 5v14l11-7z"/></svg>
                </div>
                <div class="ugc-verified-badge">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
                    ${ugcVerified}
                </div>
            </div>
            `;
        }).join('');

        const slider = ugcContainer.classList.contains('ugc-slider') ? ugcContainer
            : ugcContainer.querySelector('.ugc-slider') || ugcContainer;
        slider.innerHTML = slidesHTML;

        // Lazy load MP4 video frames to prevent network bottlenecks
        if ('IntersectionObserver' in window) {
            const videoObserver = new IntersectionObserver((entries, observer) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const video = entry.target;
                        video.src = video.dataset.src;
                        video.preload = "metadata";
                        video.classList.remove('lazy-video');
                        observer.unobserve(video);
                    }
                });
            }, { root: slider, rootMargin: '0px 200px' });
            
            slider.querySelectorAll('video.lazy-video').forEach(v => videoObserver.observe(v));
        } else {
            slider.querySelectorAll('video.lazy-video').forEach(v => {
                v.src = v.dataset.src;
                v.preload = "metadata";
            });
        }

        const ugcSection = document.getElementById('ugc-section');
        if (ugcSection) {
            ugcSection.style.display = 'block';
            if (!ugcSection.querySelector('.ugc-rating-row')) {
                /*
                if (titleEl) titleEl.insertAdjacentHTML('afterend', `
                    <div class="ugc-rating-row">
                        <span class="ugc-stars">★★★★★</span>
                        <span>4.9 · 2,400+ Verified Reviews</span>
                    </div>`);
                */
            }
            if (!ugcSection.querySelector('.ugc-dots')) {
                ugcSection.insertAdjacentHTML('beforeend', `
                    <div class="ugc-dots">
                        ${VIDEO_SOURCES.map((_, i) => `<div class="ugc-dot${i === 0 ? ' active' : ''}"></div>`).join('')}
                    </div>`);
            }
        }

        requestAnimationFrame(() => {
            this._checkUgcArrows(slider);
            
            // Always bind scroll detection to sync dots (for both mobile drag and desktop scroll)
            this._initUgcScrollDetect(slider);

            if (UGC_AUTO_SCROLL && window.innerWidth > 768) {
                this._initUgcAutoScroll(slider, UGC_AUTO_SCROLL_MS);
            }
        });

        // Listen for resize to re-check arrows
        window.addEventListener('resize', () => {
            this._checkUgcArrows(slider);
        });

        // Add click listeners to dots
        const section = document.getElementById('ugc-section');
        if (section) {
            const dotsList = section.querySelectorAll('.ugc-dot');
            dotsList.forEach((dot, index) => {
                dot.addEventListener('click', () => {
                    const maxScroll = slider.scrollWidth - slider.clientWidth;
                    if (maxScroll > 0 && dotsList.length > 1) {
                        const targetScroll = (index / (dotsList.length - 1)) * maxScroll;
                        slider.scrollTo({ left: targetScroll, behavior: 'smooth' });
                    }
                });
            });
            
            // Also ensure arrows update the scroll (if not already handled by inline onclick)
            const leftArrow = section.querySelector('.ugc-nav.prev');
            const rightArrow = section.querySelector('.ugc-nav.next');
            if (leftArrow && !leftArrow.dataset.bound) {
                leftArrow.dataset.bound = "true";
                leftArrow.addEventListener('click', () => slider.scrollBy({left: -300, behavior: 'smooth'}));
            }
            if (rightArrow && !rightArrow.dataset.bound) {
                rightArrow.dataset.bound = "true";
                rightArrow.addEventListener('click', () => slider.scrollBy({left: 300, behavior: 'smooth'}));
            }
        }
    }

    _checkUgcArrows(slider) {
        if (!slider) return;
        const section = document.getElementById('ugc-section');
        if (!section) return;
        
        const isOverflowing = slider.scrollWidth > slider.clientWidth;
        const arrows = section.querySelectorAll('.ugc-nav');
        const dots = section.querySelector('.ugc-dots');
        
        arrows.forEach(arrow => {
            arrow.style.display = (isOverflowing && window.innerWidth > 768) ? 'flex' : 'none';
        });

        if (dots) {
            dots.style.display = (isOverflowing) ? 'flex' : 'none';
        }

        slider.style.justifyContent = isOverflowing ? 'flex-start' : 'center';
    }

    _initUgcScrollDetect(slider) {
        const slides = Array.from(slider.querySelectorAll('.ugc-slide'));
        if (!slides.length) return;

        const updateDots = () => {
            const maxScroll = slider.scrollWidth - slider.clientWidth;
            let bestIdx = 0;
            
            if (maxScroll <= 0) {
                bestIdx = 0;
            } else {
                const scrollPercent = slider.scrollLeft / maxScroll;
                const clampedPercent = Math.max(0, Math.min(1, scrollPercent));
                bestIdx = Math.round(clampedPercent * (slides.length - 1));
            }

            this._updateUgcDots(slider, bestIdx);
        };

        slider.addEventListener('scroll', updateDots, { passive: true });
        window.addEventListener('resize', updateDots);
        
        setTimeout(updateDots, 100);
    }

    _updateUgcDots(slider, activeIdx) {
        const section = document.getElementById('ugc-section');
        if (!section) return;
        section.querySelectorAll('.ugc-dot').forEach((dot, i) => dot.classList.toggle('active', i === activeIdx));
    }

    _initUgcAutoScroll(slider, intervalMs) {
        let timer;
        const scrollNext = () => {
            const slides = slider.querySelectorAll('.ugc-slide');
            if (!slides.length) return;
            const slideW = slides[0].offsetWidth + 18;
            const maxScroll = slider.scrollWidth - slider.clientWidth;
            if (slider.scrollLeft >= maxScroll - slideW * 0.4) {
                slider.scrollTo({ left: 0, behavior: 'smooth' });
            } else {
                slider.scrollBy({ left: slideW, behavior: 'smooth' });
            }
        };
        const start = () => { if (!timer) timer = setInterval(scrollNext, intervalMs); };
        const stop = () => { clearInterval(timer); timer = null; };
        slider.addEventListener('mouseenter', stop);
        slider.addEventListener('touchstart', stop, { passive: true });
        slider.addEventListener('mouseleave', start);
        slider.addEventListener('touchend', () => setTimeout(start, 2500));
        start();
    }

    loadYoutubeVideo(target) {
        const slide = target.closest('.ugc-slide-lite');
        if (!slide || !slide.dataset.src) return;
        const isMp4 = slide.dataset.type === 'mp4';

        // 1. Optimized Initialization: Clear any other active videos first
        document.querySelectorAll('.ugc-slide:not(.ugc-slide-lite)').forEach(activeSlide => {
            const activeVideo = activeSlide.querySelector('iframe, video.active-video');
            if (activeVideo) activeVideo.remove();
            
            // Restore play icon and original state
            activeSlide.classList.add('ugc-slide-lite');
            activeSlide.classList.remove('is-playing');
            const newPlayBtn = document.createElement('div');
            newPlayBtn.className = 'play-button';
            newPlayBtn.innerHTML = `
                <svg viewBox="0 0 24 24" fill="white" width="32" height="32"><path d="M8 5v14l11-7z"/></svg>
            `;
            activeSlide.appendChild(newPlayBtn);
            
            const existingThumb = activeSlide.querySelector('.ugc-thumbnail');
            if (existingThumb) {
                existingThumb.style.display = 'block';
                existingThumb.style.opacity = '1';
            }
        });

        // 2. Immediate Visual Feedback
        slide.classList.remove('ugc-slide-lite');
        slide.classList.add('is-playing'); // Hide badge immediately for better UX
        const playBtn = slide.querySelector('.play-button');
        if (playBtn) playBtn.remove();
        
        const thumbnail = slide.querySelector('.ugc-thumbnail');
        if (thumbnail && !isMp4) thumbnail.style.opacity = '0';

        const loader = document.createElement('div');
        loader.className = 'ugc-loader';
        slide.appendChild(loader);

        slide.onclick = null;

        if (isMp4) {
            const video = document.createElement('video');
            video.className = 'active-video';
            video.src = slide.dataset.src;
            video.controls = true;
            video.autoplay = true;
            video.playsInline = true;
            video.style.cssText = 'width:100%; height:100%; position:absolute; top:0; left:0; border:none; z-index:1; opacity:0; transition:opacity 0.4s; object-fit: cover;';
            
            video.onplaying = () => {
                if (loader) loader.remove();
                if (thumbnail) {
                    thumbnail.style.opacity = '0';
                    setTimeout(() => { thumbnail.style.display = 'none'; }, 400);
                }
                video.style.opacity = '1';
                slide.classList.add('is-playing');
            };
            video.onpause = () => slide.classList.remove('is-playing');
            video.onended = () => slide.classList.remove('is-playing');

            video.load();
            slide.appendChild(video);
        } else {
            // 3. Native YouTube Shorts-style Embed
            const iframe = document.createElement('iframe');
            iframe.src = `${slide.dataset.src}?autoplay=1&mute=0&rel=0&modestbranding=1&controls=1&iv_load_policy=3&cc_load_policy=0&enablejsapi=1`;
            iframe.allow = 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture';
            iframe.allowFullscreen = true;
            iframe.style.cssText = 'width:100%; height:100%; position:absolute; top:0; left:0; border:none; z-index:1; opacity:0; transition:opacity 0.4s;';
            
            // 4. Advanced State Management
            const checkPlaying = (e) => {
                if (e.source !== iframe.contentWindow) return;
                try {
                    let data = e.data;
                    if (typeof data === 'string') data = JSON.parse(data);
                    
                    let state = -1;
                    if (data.event === 'onStateChange') state = data.info;
                    else if (data.event === 'infoDelivery' && data.info) state = data.info.playerState !== undefined ? data.info.playerState : data.info;

                    if (state === 1) { // 1 = Playing
                        if (loader) loader.remove();
                        if (thumbnail) {
                            thumbnail.style.opacity = '0';
                            setTimeout(() => { thumbnail.style.display = 'none'; }, 400);
                        }
                        iframe.style.opacity = '1';
                        slide.classList.add('is-playing');
                    } else if (state === 2 || state === 0) { // 2 = Paused, 0 = Ended
                        slide.classList.remove('is-playing');
                    }
                } catch (err) {}
            };
            window.addEventListener('message', checkPlaying);
            
            const observer = new MutationObserver((mutations) => {
                if (!document.body.contains(iframe)) {
                    window.removeEventListener('message', checkPlaying);
                    observer.disconnect();
                }
            });
            observer.observe(slide, { childList: true });

            iframe.onload = () => {
                if (loader) loader.remove();
                if (thumbnail) thumbnail.style.display = 'none';
                iframe.style.opacity = '1';
            };

            slide.appendChild(iframe);
        }
    }

    animateScore(finalScore) {
        let currentScore = 0;
        const progressValue = document.getElementById('progress-value');
        const progressBar = document.getElementById('circular-progress');
        if (!progressValue || !progressBar) return;

        finalScore = Math.max(0, Math.min(100, finalScore));
        const interval = setInterval(() => {
            currentScore++;
            if (currentScore >= finalScore) {
                currentScore = finalScore;
                clearInterval(interval);
            }
            progressValue.innerHTML = `<span class="score-num">${currentScore}</span>`;
            let color = this.getScoreColor(currentScore);
            progressBar.style.background = `conic-gradient(${color} ${currentScore * 3.6}deg, #eee ${currentScore * 3.6}deg)`;
        }, 20);
    }

    getScoreColor(score) {
        if (score < 50) return 'red';
        if (score < 80) return 'orange';
        return '#4caf50';
    }

    buyNow() {
        const activeProducts = this.state.recommendedProducts.filter(p => p.active);
        if (activeProducts.length === 0) {
            this.showNonBlockingMessage('No products available.');
            return;
        }

        const buyButton = document.querySelector('[data-action="buy-now"]');
        const redirectText = this.uiTranslations[this.currentLanguage]['redirecting'] || 'Redirecting...';
        buyButton.innerText = redirectText;
        buyButton.disabled = true;

        const form = document.createElement('form');
        form.method = 'POST';
        form.action = '/cart/add';

        activeProducts.forEach(product => {
            const inputId = document.createElement('input');
            inputId.type = 'hidden';
            inputId.name = 'id[]';
            inputId.value = Number(product.variantId);
            form.appendChild(inputId);

            const inputQty = document.createElement('input');
            inputQty.type = 'hidden';
            inputQty.name = 'quantity[]';
            inputQty.value = 1;
            form.appendChild(inputQty);
        });

        document.body.appendChild(form);
        form.submit();
    }

    // OTP and Input helper methods
    setupOtpInputEvents(input, index) {
        const inputs = document.querySelectorAll(".otp-input-group input");
        input.addEventListener("keydown", (e) => {
            if (e.key === "Backspace") {
                input.value = "";
                if (index > 0) inputs[index - 1].focus();
                e.preventDefault();
            } else if (e.key >= "0" && e.key <= "9") {
                input.value = "";
            }
        });
        input.addEventListener("input", () => {
            if (/^\d$/.test(input.value) && index < inputs.length - 1) inputs[index + 1].focus();
        });
    }

    openOtpPopup() {
        const modal = document.getElementById("otp-modal");
        if (!modal) return;

        // Sync translations for the modal
        this.updateStaticUI(modal);

        this.enteredPhone = this.state.userInfo.phone || "";
        const phoneInput = document.getElementById("otp-phone");
        if (phoneInput) phoneInput.value = this.enteredPhone;
        
        document.getElementById("otp-step-1").style.display = "block";
        document.getElementById("otp-step-2").style.display = "none";
        const warning = document.getElementById("phone-warning");
        if (warning) warning.style.display = "none";

        modal.style.display = "flex";
        this.resetOtpInputs();
    }

    closeOtpPopup() {
        document.getElementById("otp-modal").style.display = "none";
        clearInterval(this.otpTimer);
    }

    resetOtpInputs() {
        document.querySelectorAll(".otp-input-group input").forEach(inp => inp.value = "");
    }

    sendOtp() {
        const phone = document.getElementById("otp-phone").value.trim();
        const warning = document.getElementById("phone-warning");
        
        if (!/^\d{10}$/.test(phone)) {
            if (warning) warning.style.display = "block";
            return;
        }
        if (warning) warning.style.display = "none";

        this.enteredPhone = phone;
        
        // Instant Switch for better UX
        document.getElementById("otp-step-1").style.display = "none";
        document.getElementById("otp-step-2").style.display = "block";
        this.startOtpTimer();

        // Background call
        fetch("https://generateotp-xrtgefpbxq-em.a.run.app", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ phone }),
        }).catch(err => {
            console.error("OTP send error:", err);
            // Optionally revert UI if it fails completely, 
            // but usually we want to stay in step 2 to allow "Resend"
        });
    }

    resendOtp() {
        this.resetOtpInputs();
        this.sendOtp();
    }

    startOtpTimer() {
        this.otpExpiresAt = Date.now() + 60000;
        const resendLink = document.getElementById("resend-link");
        const timerText = document.getElementById("otp-timer");
        
        if (resendLink) resendLink.style.display = "none";
        if (timerText) timerText.style.display = "inline";

        clearInterval(this.otpTimer);
        this.otpTimer = setInterval(() => {
            const timeLeft = Math.max(0, Math.floor((this.otpExpiresAt - Date.now()) / 1000));
            if (timerText) timerText.innerText = `(${timeLeft}s)`;
            
            if (timeLeft <= 0) {
                clearInterval(this.otpTimer);
                if (resendLink) resendLink.style.display = "inline";
                if (timerText) timerText.style.display = "none";
            }
        }, 1000);
    }

    async verifyOtpFromInputs() {
        const digits = Array.from(document.querySelectorAll(".otp-input-group input")).map(i => i.value).join("");
        if (digits.length < 6) return;

        const verifyBtn = document.querySelector('[data-action="verify-otp"]');
        if (verifyBtn) {
            verifyBtn.disabled = true;
            const verifyingText = this.uiTranslations[this.currentLanguage]['verifying'] || 'Verifying...';
            verifyBtn.innerText = verifyingText;
        }

        try {
            const requestBody = { phone: this.enteredPhone, otp: digits };
            if (this.state.finalDocId) {
                requestBody.docId = this.state.finalDocId;
            }

            const response = await fetch("https://verifyotp-xrtgefpbxq-em.a.run.app", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(requestBody),
            });
            const data = await response.json();

            if (data.success) {
                // SYNC PHONE NUMBER IF DIFFERENT
                const initialPhone = this.state.userInfo.phone;
                const verifiedPhone = this.enteredPhone;

                if (initialPhone !== verifiedPhone) {
                    this.state.userInfo.phone = verifiedPhone;
                    if (this.state.finalDocId) {
                        const docRef = this.db.collection('questionnaire_submissions').doc(this.state.finalDocId);
                        await docRef.update({
                            phone: verifiedPhone,
                            "rawState.userInfo.phone": verifiedPhone
                        });
                    }
                }

                window.open(`https://wa.me/918287006498?text=I want my detailed HealthScore360 report`, '_blank');
                this.closeOtpPopup();
            } else {
                alert("Invalid OTP. Please try again.");
                this.resetOtpInputs();
                const inputs = document.querySelectorAll(".otp-input-group input");
                if (inputs[0]) inputs[0].focus();
            }
        } catch (e) {
            console.error("OTP Verification Error:", e);
            alert("Verification failed. Please try again.");
        } finally {
            if (verifyBtn) {
                verifyBtn.disabled = false;
                const verifyText = this.uiTranslations[this.currentLanguage]?.['otp-btn-verify'] || 'Verify & Get Report';
                verifyBtn.innerText = verifyText;
            }
        }
    }

    initDynamicHeightSync() {
        const leftColumn = document.querySelector('.left-column');
        const productList = document.getElementById('product-list');
        const rightContainer = document.querySelector('.recommended-treatment');
        const checkoutSection = document.querySelector('.checkout-section');
        const floatingBar = document.getElementById('floating-checkout-bar');
        const header = rightContainer ? rightContainer.querySelector('h3') : null;

        if (!leftColumn || !productList || !rightContainer) return;

        const syncHeight = () => {
            const leftHeight = leftColumn.offsetHeight;
            const headerHeight = header ? header.offsetHeight : 0;
            const checkoutHeight = checkoutSection ? checkoutSection.offsetHeight : 0;
            
            // Calculate available space for the product list
            const availableHeight = leftHeight - headerHeight - checkoutHeight - 80;
            
            if (availableHeight > 200) {
                productList.style.maxHeight = `${availableHeight}px`;
            } else {
                productList.style.maxHeight = '480px'; 
            }
        };

        // Resize Observer for Dynamic Height
        const resObserver = new ResizeObserver(() => {
            requestAnimationFrame(syncHeight);
        });
        if (leftColumn) resObserver.observe(leftColumn);
        syncHeight();
    }

    showNonBlockingMessage(msg) {
        console.log("Message:", msg);
        // Fallback to simple alert or a toast if needed
        alert(msg);
    }
}

// Initialization logic
document.addEventListener('DOMContentLoaded', () => {
    if (typeof questionnaireConfig !== 'undefined' && typeof window.db !== 'undefined') {
        window.myQuestionnaire = new QuestionnaireEngine(questionnaireConfig);
    }
});
