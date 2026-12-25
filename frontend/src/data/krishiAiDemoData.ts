export const SUGGESTED_QUESTIONS = [
  'How can I improve wheat production?',
  'What should I do if my crop leaves turn yellow?',
  'How do I prepare my field for the next season?',
  'How can I reduce irrigation water usage?',
  'What are common precautions against crop diseases?',
  'How should I store harvested crops?',
] as const;

export interface AssistantReply {
  topicLabel: string;
  directAnswer: string;
  practicalSteps: string[];
  precautions: string[];
  kvkReminder: string;
}

const AGRI_KEYWORDS = [
  'crop',
  'farm',
  'field',
  'soil',
  'seed',
  'wheat',
  'rice',
  'paddy',
  'maize',
  'mustard',
  'chickpea',
  'chana',
  'tomato',
  'potato',
  'plant',
  'leaf',
  'leaves',
  'yellow',
  'water',
  'irrigat',
  'drip',
  'sprinkler',
  'fertilizer',
  'urea',
  'compost',
  'manure',
  'nutrient',
  'disease',
  'pest',
  'insect',
  'fungus',
  'blight',
  'rust',
  'harvest',
  'store',
  'storage',
  'grain',
  'sow',
  'yield',
  'production',
  'rabi',
  'kharif',
  'weather',
  'rain',
  'mandi',
  'market',
  'krishi',
];

function includesAny(text: string, terms: string[]): boolean {
  return terms.some((term) => text.includes(term));
}

export function generateDemoAssistantReply(question: string): AssistantReply {
  const q = question.trim().toLowerCase();

  // 1. Live weather, market, or soil-lab queries (integrations not active yet)
  if (
    includesAny(q, [
      'weather',
      'rain',
      'forecast',
      'temperature',
      'mandi',
      'market price',
      'bhav',
      'rate today',
      'soil test',
    ])
  ) {
    return {
      topicLabel: 'Live Data Not Connected',
      directAnswer:
        'Live local weather, mandi market prices, and soil-testing integrations are not active yet in this demonstration step.',
      practicalSteps: [
        'Use the Farmer Dashboard Weather card to preview the layout for upcoming weather integration.',
        'For immediate local forecasts, check IMD/Meghdoot advisories before planning irrigation or spraying.',
        'For current mandi rates, verify with your nearest APMC mandi board or e-NAM portal.',
      ],
      precautions: [
        'Do not make spray or harvest timing decisions based on sample demonstration numbers.',
        'Always confirm local soil nutrient levels with an accredited soil testing laboratory.',
      ],
      kvkReminder:
        'Your local Krishi Vigyan Kendra (KVK) or state agriculture helpline can share verified district-level weather and market advisories.',
    };
  }

  // 2. Yellow leaves / nutrient or stress symptoms
  if (includesAny(q, ['yellow', 'pale', 'chlorosis', 'leaf', 'leaves'])) {
    return {
      topicLabel: 'Leaf Symptoms & Nutrition',
      directAnswer:
        'Yellowing leaves often point to moisture imbalance, root-zone aeration issues, or nutrient stress, depending on whether older or newer leaves are affected first.',
      practicalSteps: [
        'Check whether yellowing starts on lower older leaves or upper new leaves, and note if patches are uniform or scattered.',
        'Inspect topsoil drainage to rule out standing water or compacted soil around the roots.',
        'Check the underside of affected leaves for tiny sap-sucking insects before taking action.',
      ],
      precautions: [
        'Avoid applying extra fertilizer blindly without checking soil moisture and root health first.',
        'Do not spray chemical mixtures without confirming the exact cause.',
      ],
      kvkReminder:
        'Consult a qualified agricultural officer or your nearest KVK with a fresh leaf sample for accurate nutrient or pest diagnosis.',
    };
  }

  // 3. Wheat & crop production improvement
  if (includesAny(q, ['wheat', 'production', 'yield', 'sow', 'seed'])) {
    return {
      topicLabel: 'Crop Cultivation',
      directAnswer:
        'Improving crop productivity starts with certified seed selection, timely sowing, balanced soil nutrition, and well-timed irrigation at critical growth stages.',
      practicalSteps: [
        'Use region-recommended, certified seeds treated as advised by your state agriculture department.',
        'Follow timely sowing windows and maintain proper row spacing for healthy air circulation.',
        'Prioritize irrigation at critical stages (such as crown root initiation and grain filling in wheat).',
        'Keep early weeds under control during the first 30–40 days after sowing.',
      ],
      precautions: [
        'Avoid overcrowding seeds or over-irrigating during early emergence.',
        'Base fertilizer choices on a soil health card rather than guesswork.',
      ],
      kvkReminder:
        'Verify variety selection and local sowing dates with your district KVK or state agricultural university.',
    };
  }

  // 4. Field preparation
  if (includesAny(q, ['prepare', 'next season', 'soil', 'tillage', 'compost', 'plough'])) {
    return {
      topicLabel: 'Field & Soil Preparation',
      directAnswer:
        'Good field preparation builds soil structure, reduces leftover pest pressure, and helps the next crop establish evenly.',
      practicalSteps: [
        'Clear heavily diseased crop residues from the previous harvest and level the field for uniform water flow.',
        'Incorporate well-decomposed farmyard manure or compost before final seedbed preparation.',
        'Consider soil testing prior to sowing so basal nutrients match actual field needs.',
      ],
      precautions: [
        'Avoid working the soil when it is too wet, as this can cause compaction and clodding.',
        'Do not burn crop residues, which harms beneficial soil microbes and organic matter.',
      ],
      kvkReminder:
        'Check with your local KVK for soil testing facilities and region-specific crop rotation advice.',
    };
  }

  // 5. Irrigation & water management
  if (includesAny(q, ['water', 'irrigat', 'drip', 'sprinkler', 'moisture', 'drought'])) {
    return {
      topicLabel: 'Water Management',
      directAnswer:
        'Efficient irrigation focuses on watering at the right crop stage, reducing evaporation losses, and keeping soil moisture steady without waterlogging.',
      practicalSteps: [
        'Irrigate during early morning or late afternoon to reduce evaporation loss.',
        'Use check basins, raised beds, drip, or sprinkler systems where suited to your crop.',
        'Apply organic mulch between rows where practical to conserve topsoil moisture.',
      ],
      precautions: [
        'Avoid deep flooding that starves roots of oxygen and washes away nutrients.',
        'Check field drainage channels before expected rainfall.',
      ],
      kvkReminder:
        'Ask your local irrigation or KVK advisor about micro-irrigation subsidies and crop-specific water schedules.',
    };
  }

  // 6. Crop disease precautions
  if (includesAny(q, ['disease', 'pest', 'precaution', 'fungus', 'blight', 'rust', 'insect'])) {
    return {
      topicLabel: 'Disease & Pest Precautions',
      directAnswer:
        'Preventing crop diseases relies on clean seed, good airflow, timely field scouting, and avoiding prolonged leaf wetness.',
      practicalSteps: [
        'Walk field borders and center rows every few days to spot early symptoms.',
        'Practice crop rotation instead of growing the same crop family continuously on the same plot.',
        'Keep bunds clean of host weeds and clean tools after working in affected patches.',
      ],
      precautions: [
        'Never apply unverified chemical dosages or mix incompatible sprays.',
        'Follow recommended safety gear and pre-harvest waiting periods if any approved treatment is advised.',
      ],
      kvkReminder:
        'Always confirm disease identity and approved management steps with an agricultural expert or KVK specialist.',
    };
  }

  // 7. Post-harvest storage
  if (includesAny(q, ['store', 'storage', 'harvest', 'grain', 'silo', 'gunny'])) {
    return {
      topicLabel: 'Post-Harvest Storage',
      directAnswer:
        'Safe grain storage depends on proper drying before storage, clean moisture-free containers, and regular inspection against pests.',
      practicalSteps: [
        'Dry harvested grain thoroughly on clean tarpaulins or drying floors until grains feel hard and dry.',
        'Clean storage bins, metal silos, or gunny bags before filling, and stack bags on wooden pallets away from walls.',
        'Inspect stored grain periodically for warmth, clumping, or insect activity.',
      ],
      precautions: [
        'Never seal damp grain into airtight bags or bins, as this leads to mold and spoilage.',
        'Keep storage areas dry, ventilated, and protected from rodents and rain leaks.',
      ],
      kvkReminder:
        'Check with your local KVK or warehousing office for safe, region-approved grain storage practices.',
    };
  }

  // 8. Out-of-scope check
  if (!includesAny(q, AGRI_KEYWORDS)) {
    return {
      topicLabel: 'Outside Current Scope',
      directAnswer:
        'Krishi AI Assistant is focused strictly on agriculture and farming topics—such as crop care, soil preparation, irrigation, disease precautions, and grain storage.',
      practicalSteps: [
        'Try asking about a specific crop (e.g., wheat, rice, mustard, chickpea, tomato, or potato).',
        'Or choose one of the suggested farming questions to see a structured demonstration response.',
      ],
      precautions: [
        'This demonstration assistant does not answer general non-agricultural questions.',
      ],
      kvkReminder:
        'For agricultural support in your area, you can also reach out to your nearest Krishi Vigyan Kendra (KVK).',
    };
  }

  // 9. General agricultural fallback
  return {
    topicLabel: 'General Farming Guidance',
    directAnswer:
      'I can share structured demonstration tips on crop cultivation, soil preparation, irrigation, leaf symptom precautions, and post-harvest storage.',
    practicalSteps: [
      'Mention your crop name and growth stage for more relevant demonstration guidance.',
      'Share whether your question relates to watering, soil health, visible symptoms, or storage.',
    ],
    precautions: [
      'Demonstration responses provide general good practices only and are not a substitute for field inspection.',
    ],
    kvkReminder:
      'Please verify location-specific recommendations with a qualified agricultural expert or your local KVK.',
  };
}
