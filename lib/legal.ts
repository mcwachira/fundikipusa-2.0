
export type LegalPage = {
    slug: string;
    title: string;
    intro: string;
    sections: {
        h: string;
        p: string;
    }[];
};

const updated = "November 2026";

export const legalPages: LegalPage[] = [
    {
        slug: "privacy",
        title: "Privacy Policy",
        intro: `How Fundi Kipusa CBO collects, uses and protects your personal information. Last updated ${updated}.`,
        sections: [
            {
                h: "What We Collect",
                p: "Contact details you give us (name, email, phone, delivery address), order and donation records, M-Pesa receipt references, and, for nurses, profile details, CVs, certificates and interview videos you upload.",
            },
            {
                h: "How We Use It",
                p: "To deliver orders, record donations, answer enquiries, and run the nursing recruitment programme. We do not sell personal data.",
            },
            {
                h: "Who Can See It",
                p: "Our staff with an administrator account. Nurse documents and videos are kept in private storage and are only shown to verified employers whose access has been approved and who you have consented to share with.",
            },
            {
                h: "Payments",
                p: "M-Pesa payments are processed by Safaricom. We store the transaction reference, never your M-Pesa PIN.",
            },
            {
                h: "Your Rights",
                p: "Under the Kenya Data Protection Act 2019 you can ask to see, correct or delete your data. Email contact@fundikipusa.co.ke.",
            },
        ],
    },
    {
        slug: "terms",
        title: "Terms and Conditions",
        intro: `Terms for using the Fundi Kipusa website and shop. Last updated ${updated}.`,
        sections: [
            {
                h: "Orders",
                p: "Prices are in Kenyan shillings and confirmed at checkout. An order is accepted once payment is confirmed. We may cancel and refund an order if an item is out of stock.",
            },
            {
                h: "Delivery",
                p: "We deliver within Kenya using local couriers. Tracking details are shown on your order page once shipped.",
            },
            {
                h: "Returns",
                p: "Contact us within 7 days of delivery if an item arrives damaged or not as described.",
            },
            {
                h: "Donations",
                p: "Donations support Fundi Kipusa youth programmes and are non-refundable except where made in error.",
            },
        ],
    },
    {
        slug: "cookies",
        title: "Cookies Policy",
        intro: `How this site uses cookies and browser storage. Last updated ${updated}.`,
        sections: [
            {
                h: "Essential Storage",
                p: "We store your cart, theme preference and sign-in session in your browser so the site works. These cannot be switched off.",
            },
            {
                h: "No Advertising Cookies",
                p: "We do not use advertising or cross-site tracking cookies.",
            },
        ],
    },
    {
        slug: "employer-terms",
        title: "Employer Terms",
        intro: `Terms for healthcare employers using the recruitment portal. Last updated ${updated}.`,
        sections: [
            {
                h: "Verification",
                p: "Employer accounts must be verified by Fundi Kipusa before requesting access to candidates.",
            },
            {
                h: "Paid Access",
                p: "Unlocking a candidate's full profile requires a paid access fee. Access lasts 90 days from approval and can be revoked for misuse.",
            },
            {
                h: "Use of Candidate Data",
                p: "Candidate information may only be used to recruit that candidate. Copying, sharing or downloading documents for any other purpose is prohibited.",
            },
            {
                h: "No Recruitment Fees to Nurses",
                p: "Employers must not charge nurses any fee for recruitment introduced through Fundi Kipusa.",
            },
        ],
    },
    {
        slug: "nurse-terms",
        title: "Nurse Terms",
        intro: `Terms for nurses joining the recruitment programme. Last updated ${updated}.`,
        sections: [
            {
                h: "Accurate Information",
                p: "You confirm your qualifications, registration and documents are genuine. False information leads to removal.",
            },
            {
                h: "Consent to Share",
                p: "Before submitting your profile you agree that verified, paying employers may see your full profile, documents and interview video. Employers who haven't paid only see an anonymous summary.",
            },
            {
                h: "Withdrawing Consent",
                p: "Untick the consent box on your profile or email us to stop sharing. Employers then lose access to your full profile.",
            },
        ],
    },
];

export const getLegalPage = (slug: string) =>
    legalPages.find((page) => page.slug === slug);
