
export const contact = {
    email: "contact@fundikipusa.co.ke",
    phone: "+254 713956590",
    address: "Mtwapa Creek, Mtwapa, Kilifi, Kenya",
};

export type Tone = "primary" | "secondary" | "accent";

export type Project = {
    slug: string;
    title: string;
    tagline: string;
    intro: string;
    image: string;
    media: string[];
    pillars: {
        title: string;
        text: string;
        tone: Tone;
    }[];
};

export const projects: Project[] = [
    {
        slug: "agriculture",
        title: "Agriculture",
        tagline: "Farming 4.0 and Decentralized Farming",
        image: "/images/farm/farm2.jpg",
        media: ["/images/farm/women.jpg", "/images/pages/farming3.jpg"],
        intro:
            "Fundi Kipusa’s agriculture work brings practical growing methods together with appropriate technology. At Hasiera Farm, the organisation documents organic food growing, I-Pot vertical planters, reused containers for seedlings, recycling and vermiculture. Farming 4.0 and De-Fa (Decentralized Farming) frame this work as a way to share useful skills and explore food production with the resources available locally.",
        pillars: [
            {
                title: "Recycling",
                text: "The project describes reusing discarded plastic as seedling containers, turning a waste material into a practical growing resource.",
                tone: "primary",
            },
            {
                title: "Organic Farming",
                text: "Hasiera Farm is the setting for practical food-growing work, including organic methods and natural inputs such as neem.",
                tone: "secondary",
            },
            {
                title: "Organic Compost",
                text: "Vermiculture is part of the farm’s approach to producing compost and learning about soil-building methods.",
                tone: "accent",
            },
        ],
    },
    {
        slug: "construction",
        title: "Construction",
        tagline: "Sustainable, low-cost housing",
        image: "/images/construction.webp",
        media: ["/images/pages/construction3.jpg", "/images/pages/creativehouse2.jpg"],
        intro:
            "Fundi Kipusa’s construction work connects practical building skills with design. The original project describes training young people in construction methods and computer-aided design, alongside an interest in sustainable, lower-cost homes that use space thoughtfully. This page presents the documented focus and does not imply that every design shown has been completed.",
        pillars: [
            {
                title: "Design & Modeling",
                text: "The original project describes using CAD tools and Blender to develop architectural models and communicate design ideas in three dimensions.",
                tone: "primary",
            },
            {
                title: "Education",
                text: "Practical learning introduces young people to construction techniques and digital design tools that can support future work.",
                tone: "secondary",
            },
            {
                title: "Construction",
                text: "The source describes client-oriented building design and construction. Current project examples and completion details should be confirmed before being presented as case studies.",
                tone: "accent",
            },
        ],
    },
    {
        slug: "engineering",
        title: "Engineering",
        tagline: "Fabrication, mechanics, robotics and vehicles",
        image: "/images/engineering.webp",
        media: ["/images/garage/fabrication1.jpg", "/images/garage/solar tuktuk3.jpg", "/images/garage/WhatsApp Image 2026-08-14 at 11.50.27 AM.jpeg"],
        intro:
            "The Mtwapa workshop is a place for learning by making. Fundi Kipusa’s engineering material covers fabrication, mechanics, vehicle engineering and prototyping, with Speed Shop Kenya named as its engineering centre. The original site highlights a solar tuk-tuk and practical work on vehicles and farm equipment as examples of applying technical ideas to local needs.",
        pillars: [
            {
                title: "Research & Development",
                text: "Speed Shop Kenya is identified as the engineering centre for exploration, design and hands-on technical work.",
                tone: "primary",
            },
            {
                title: "Education",
                text: "The source describes practical learning through fabrication, vehicle work and making devices for use at Hasiera Farm.",
                tone: "secondary",
            },
            {
                title: "Prototyping",
                text: "Prototyping gives learners a way to move from an idea to a working model, test how it performs and improve the design.",
                tone: "accent",
            },
        ],
    },
    {
        slug: "blockchain",
        title: "Blockchain",
        tagline: "Kadogo Labs & Kadogo Coins",
        image: "/images/blockchain/blockchain1.png",
        media: ["/images/blockchain/blockchain1.jpg"],
        intro:
            "Fundi Kipusa’s technology work includes blockchain education and experimentation. The original site names Kadogo Labs and describes exploring applications, including a Cardano-based concept intended to address challenges faced by farmers. This project is presented as technology learning and development; it is not an investment offer or a claim about financial performance.",
        pillars: [
            {
                title: "Software Development",
                text: "The source describes developing a decentralized application concept on Cardano in response to issues farmers face.",
                tone: "primary",
            },
            {
                title: "Digital literacy",
                text: "The source connects Kadogo Coins with explaining cryptocurrency markets. This page makes no investment recommendation or return claim.",
                tone: "secondary",
            },
            {
                title: "Experimentation",
                text: "The original material also describes exploring blockchain validation and staking as technical subjects.",
                tone: "accent",
            },
        ],
    },
    {
        slug: "design-gym",
        title: "Design & Gym",
        tagline: "Outdoor fitness and jungle gym design",
        image: "/images/gym/gym-2.jpg",
        media: ["/images/gym/gym-3.jpg", "/images/gym/gym-4.jpg", "/images/gym/20230126_090647.jpg"],
        intro:
            "Fundi Kipusa’s original site documents outdoor group fitness as well as the design of jungle gyms for hotels and villas. The local photographs and video show people exercising together outdoors; they do not establish a membership scheme or a fixed set of fitness services.",
        pillars: [
            {
                title: "Outdoor group fitness",
                text: "Local photographs and video document group exercise sessions outdoors.",
                tone: "accent",
            },
            {
                title: "Jungle gym design",
                text: "The original project describes designing jungle gyms for leisure hotels and villas.",
                tone: "primary",
            },
            {
                title: "Skills through doing",
                text: "Practical design and shared activity connect creativity, movement and community life.",
                tone: "secondary",
            },
        ],
    },
];

export const toneClass: Record<Tone, string> = {
    primary: "bg-primary text-primary-foreground",
    secondary: "bg-secondary text-secondary-foreground",
    accent: "bg-accent text-accent-foreground",
};

export const team = [
    { name: "Heino Dahmen", roleKey: "founderMentor" },
    { name: "Zynab", roleKey: "socialMedia" },
    { name: "Mark Murimi", roleKey: "manager" },
    { name: "Charles Wachira", roleKey: "softwareDeveloper" },
];
