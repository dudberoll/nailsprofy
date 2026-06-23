import data from "./nailsprofi.json";

export type SourcePriceItem = {
	name: string;
	duration?: string;
	price_text: string;
};

export type SourcePriceSection = {
	name: string;
	items: SourcePriceItem[];
};

export type SourceService = {
	title: string;
	price_sections?: SourcePriceSection[];
};

export type PriceItem = {
	name: string;
	description?: string;
	prices: [string, string][];
};

export type PriceGroup = {
	title: string;
	note?: string;
	items: PriceItem[];
};

export type ServiceCategory = {
	id: string;
	label: string;
	image: string;
	heroImage: string;
	heroAlt: string;
	priceGroups: PriceGroup[];
};

const sourceServices = data.services as SourceService[];

const normalizePrice = (price: string) => price.replace(/\s*р\./u, " ₽").trim();

const sourcePriceGroups = (
	serviceTitles: string[],
	options: { maxSections?: number; maxItems?: number } = {},
): PriceGroup[] =>
	serviceTitles.flatMap((title) => {
		const service = sourceServices.find((item) => item.title === title);
		const sections = service?.price_sections ?? [];

		return sections.slice(0, options.maxSections ?? sections.length).map((section) => ({
			title: section.name,
			items: section.items.slice(0, options.maxItems ?? section.items.length).map((item) => ({
				name: item.name,
				description: item.duration ? `Длительность: ${item.duration}` : undefined,
				prices: [["Цена", normalizePrice(item.price_text)]],
			})),
		}));
	});

const unavailableGroup = (title: string): PriceGroup[] => [
	{
		title,
		note: "Подробный прайс по этому направлению добавим после следующей выгрузки. Сейчас точную стоимость можно уточнить у администратора при записи.",
		items: [],
	},
];

const manicurePriceGroups: PriceGroup[] = [
	{
		title: "Маникюр",
		items: [
			{
				name: "Без покрытия",
				description: "Классический/комбинированный/аппаратный маникюр.",
				prices: [
					["Мастер", "2 400 ₽"],
					["Топ-мастер", "2 600 ₽"],
					["Мастер-эксперт", "2 700 ₽"],
				],
			},
			{
				name: "Комплекс маникюра с покрытием лаком",
				prices: [
					["Мастер", "3 200 ₽"],
					["Топ-мастер", "3 600 ₽"],
					["Мастер-эксперт", "3 800 ₽"],
				],
			},
			{
				name: "Комплекс маникюра с покрытием гель-лаком",
				prices: [
					["Мастер", "3 900 ₽"],
					["Топ-мастер", "4 300 ₽"],
					["Мастер-эксперт", "4 500 ₽"],
				],
			},
		],
	},
	{
		title: "Пилочный маникюр",
		items: [
			{
				name: "Без покрытия",
				prices: [
					["Мастер", "2 800 ₽"],
					["Топ-мастер", "3 000 ₽"],
				],
			},
			{
				name: "Комплекс пилочного маникюра с покрытием лаком",
				prices: [
					["Мастер", "3 600 ₽"],
					["Топ-мастер", "4 000 ₽"],
				],
			},
			{
				name: "Комплекс пилочного маникюра с покрытием гель-лаком",
				prices: [
					["Мастер", "4 300 ₽"],
					["Топ-мастер", "4 700 ₽"],
					["Мастер-эксперт", "4 900 ₽"],
				],
			},
		],
	},
	{
		title: "Мужской маникюр",
		items: [
			{
				name: "Мужской маникюр",
				prices: [
					["Мастер", "2 700 ₽"],
					["Топ-мастер", "2 900 ₽"],
				],
			},
		],
	},
];

export const serviceCategories: ServiceCategory[] = [
	{
		id: "manicure",
		label: "Маникюр",
		image: "/images/services/manicure-closeup.jpg",
		heroImage: "/images/services/manicure-closeup.jpg",
		heroAlt: "Нежный нюдовый маникюр с розой и лепестками",
		priceGroups: manicurePriceGroups,
	},
	{
		id: "pedicure",
		label: "Педикюр",
		image: "/images/services/pedicure-spa.jpg",
		heroImage: "/images/services/pedicure-spa.jpg",
		heroAlt: "Аккуратный педикюр в розовой спа-зоне",
		priceGroups: sourcePriceGroups(["Педикюр"]),
	},
	{
		id: "brows",
		label: "Брови",
		image: "/images/services/brows-portrait.jpg",
		heroImage: "/images/services/brows-portrait.jpg",
		heroAlt: "Портрет с аккуратными натуральными бровями",
		priceGroups: sourcePriceGroups(["Услуги бровиста"]),
	},
	{
		id: "makeup",
		label: "Макияж",
		image: "/images/services/makeup-application.jpg",
		heroImage: "/images/services/makeup-application.jpg",
		heroAlt: "Нанесение макияжа кистью у зеркала",
		priceGroups: unavailableGroup("Макияж"),
	},
	{
		id: "hair",
		label: "Волосы",
		image: "/images/services/hair-care.jpg",
		heroImage: "/images/services/hair-care.jpg",
		heroAlt: "Мягкая укладка длинных волос на свету",
		priceGroups: sourcePriceGroups(["Стрижка волос", "Укладка волос", "Окрашивание волос"], {
			maxSections: 2,
			maxItems: 6,
		}),
	},
	{
		id: "epilation",
		label: "Эпиляция",
		image: "/images/services/epilation-smooth-legs.jpg",
		heroImage: "/images/services/epilation-smooth-legs.jpg",
		heroAlt: "Гладкая кожа ног после ухода",
		priceGroups: unavailableGroup("Эпиляция"),
	},
	{
		id: "lashes",
		label: "Ресницы",
		image: "/images/services/lashes-portrait.jpg",
		heroImage: "/images/services/lashes-portrait.jpg",
		heroAlt: "Крупный портрет с акцентом на ресницы",
		priceGroups: unavailableGroup("Ресницы"),
	},
	{
		id: "training",
		label: "Обучение",
		image: "/images/services/training-manicure-session.jpg",
		heroImage: "/images/services/training-manicure-session.jpg",
		heroAlt: "Мастер показывает технику маникюра клиентке",
		priceGroups: unavailableGroup("Обучение"),
	},
];

export const initialServiceCategory = serviceCategories[0];
