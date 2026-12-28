const PRODUCT_REGISTRY = {
    HER_MENSES: { handle: 'harmen' },
    D3K2: { handle: 'vitamin-d3k2' },
    INTIMATE_WASH: { handle: 'aloezy-intimate-foam-wash' },
    HORMONIHERB_TEA: { handle: 'tea-for-period-cramps' },
    THYROIDINUM: { handle: 'thyrostatin-3x' }, // Thyrostatin 3X
    ORLISTAT: { handle: 'orlistat-60-mg' },
    SLIMTOX_RELAX_TEA: { handle: 'leanroutine' }, // LeanRoutine, for men
    SLIMTOX_ENERGY_TEA: { handle: 'slimtox-energy-tea' },
    GARCINIA: { handle: 'garcenia-cambogia-drops' },
    BOLDUP: { handle: 'boldup-50-mg' }, // Sildenafil 50 mg, for ED
    ASHWAGANDHA: { handle: 'ashwagandha-tablets' },
    SHILAJIT: { handle: 'pure-himalayan-shilajit-resin-20g' },
    PERFORMANCE_KIT: { handle: 'p-e-e-d-integrated-kit' }, // Confidence & Performance Booster Kit, for ED + PE
};

const productDatabaseCommon = {

    [PRODUCT_REGISTRY.HER_MENSES.handle]: {
        description: 'Her Menses is a carefully made homeopathic solution that works to restore balance to your menstrual health...',
        whyPoints: [
            'Helps fix irregular or missed periods.',
            'Soothes pain, irritability, and emotional ups and downs.',
            'Useful in PCOS, delayed or painful periods.',
        ],
    },

    [PRODUCT_REGISTRY.D3K2.handle]: {
        description: "Zencal D3K2 is a daily wellness essential made to support bone strength...",
        whyPoints: [
            'Boosts metabolism and supports fat breakdown.',
            'Helps D3 work better and keeps calcium in bones, not in fat cells.',
            'Helps reduce fatigue and balance mood.',
        ],
    },

    [PRODUCT_REGISTRY.INTIMATE_WASH.handle]: {
        description: "sehatUP’s Intimate Foam Wash is a soothing, pH-balanced cleanser for daily hygiene...",
        whyPoints: [
            'Soothe and calm the skin.',
            'Maintain healthy pH balance.',
            'Gentle and safe for daily use.',
        ],
    },

    [PRODUCT_REGISTRY.HORMONIHERB_TEA.handle]: {
        description: "HormoniHerb Tea is a carefully mixed herbal infusion designed to support hormonal health...",
        whyPoints: [
            'Relax muscles and reduce cramping.',
            'Reduce bloating and water retention.',
            'Support hormonal balance.',
        ],
    },

    [PRODUCT_REGISTRY.THYROIDINUM.handle]: {
        description: "A homeopathic remedy to support thyroid function naturally.",
        whyPoints: [
            "Supports healthy thyroid function.",
            "Helps with low energy and tiredness.",
            "Supports metabolism and digestion.",
        ],
    },

    [PRODUCT_REGISTRY.ORLISTAT.handle]: {
        description: "Orlistat 60 mg supports fat loss by reducing dietary fat absorption.",
        whyPoints: [
            "Helps lose weight by blocking fat absorption.",
        ],
    },

    [PRODUCT_REGISTRY.SLIMTOX_RELAX_TEA.handle]: {
        description: "A calming herbal tea with Tulsi, Hibiscus, Garcinia and Green Tea for weight management.",
        whyPoints: [
            "Supports metabolism and digestion.",
            "Helps you feel calmer and less stressed.",
            "Helps reduce stress eating.",
        ],
    },

    [PRODUCT_REGISTRY.SLIMTOX_ENERGY_TEA.handle]: {
        description: "An energizing herbal tea that boosts metabolism and reduces cravings.",
        whyPoints: [
            "Boost fat burning.",
            "Improve digestion.",
            "Control sugar cravings.",
        ],
    },

    [PRODUCT_REGISTRY.GARCINIA.handle]: {
        description: "A natural supplement that supports fat metabolism and reduces emotional eating.",
        whyPoints: [
            "Reduces appetite.",
            "Blocks fat production.",
        ],
    },

    [PRODUCT_REGISTRY.BOLDUP.handle]: {
        description: "Sildenafil 50 mg, a prescription medicine for erectile dysfunction, taken under a doctor's guidance.",
        whyPoints: [
            "Supports blood flow for a firmer erection.",
            "Clinically studied for ED.",
            "Doctor reviews your health before use.",
        ],
    },

    [PRODUCT_REGISTRY.ASHWAGANDHA.handle]: {
        description: "The King of Herbs in Ayurveda for stamina, libido, and stress tolerance.",
        whyPoints: [
            "Improves libido.",
            "Enhances stamina.",
            "Supports stronger erections.",
        ],
    },

    [PRODUCT_REGISTRY.SHILAJIT.handle]: {
        description: "Pure Himalayan Shilajit with 85+ minerals and high fulvic acid.",
        whyPoints: [
            "Enhances testosterone levels.",
            "Improves blood flow.",
            "Supports sexual health.",
        ],
    },

    [PRODUCT_REGISTRY.PERFORMANCE_KIT.handle]: {
        description: "A homeopathic and Ayurvedic kit for both erectile and early ejaculation concerns, with doctor support.",
        whyPoints: [
            "Supports stamina and lasting longer.",
            "Supports desire and performance.",
            "Comes with doctor guidance.",
        ],
    },

};

/**
 * Hydrates the product database with live data from Shopify.
 * Now uses Handles (from PRODUCT_REGISTRY) to match products.
 */
function hydrateProductDatabase() {
    const staticDB = productDatabaseCommon;
    const liveDB = window.shopifyLiveProducts || {};
    const finalDB = {};

    // Use Registry to build the final database keyed by Internal ID
    Object.keys(PRODUCT_REGISTRY).forEach(idKey => {
        const productInfo = PRODUCT_REGISTRY[idKey];
        const handle = productInfo.handle;

        // 1. Get static data (using handle as key in staticDB)
        const staticData = staticDB[handle] || {
            description: "Product details coming soon.",
            whyPoints: ["High quality ingredients", "Scientifically formulated"]
        };

        // 2. Get live Shopify data
        const liveProduct = liveDB[handle];

        if (!liveProduct) {
            // Fallback if product not found in the current Shopify collection
            finalDB[idKey] = {
                ...staticData,
                name: idKey.replace(/_/g, ' '),
                active: false
            };
            return;
        }

        // 3. Select best variant
        const variants = Object.values(liveProduct.variants);
        const liveVariant = variants.find(v => v.available) || variants[0];

        // 4. Merge everything into the Stable ID key
        finalDB[idKey] = {
            ...staticData,
            name: liveProduct.title,
            image: liveProduct.featuredImage,
            variantId: Object.keys(liveProduct.variants).find(id => liveProduct.variants[id] === liveVariant),
            regularPrice: (liveVariant.compareAtPrice || liveVariant.price) / 100,
            salePrice: liveVariant.price / 100,
            active: liveVariant.available && liveVariant.price > 0,
            handle: handle // Store handle for reference
        };
    });

    return finalDB;
}

// Expose safely to window
window.PRODUCT_REGISTRY = PRODUCT_REGISTRY;
window.productDatabase = hydrateProductDatabase();
