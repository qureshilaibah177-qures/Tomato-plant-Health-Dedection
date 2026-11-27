export const TOMATO_DISEASES = [
  {
    id: 0,
    className: 'Tomato___Bacterial_spot',
    displayName: 'Bacterial Spot',
    category: 'Bacterial',
    symptoms:
      'Small dark brown to black water-soaked spots on leaves that often form yellow halos and lead to leaf drop.',
    care: 'Remove badly affected leaves, avoid overhead watering, and keep plants spaced for airflow.',
  },
  {
    id: 1,
    className: 'Tomato___Early_blight',
    displayName: 'Early Blight',
    category: 'Fungal',
    symptoms:
      'Dark concentric target rings on older lower leaves accompanied by surrounding yellowing.',
    care: 'Remove affected lower leaves, avoid wetting foliage, and rotate crops where possible.',
  },
  {
    id: 2,
    className: 'Tomato___Late_blight',
    displayName: 'Late Blight',
    category: 'Fungal',
    symptoms:
      'Large irregular dark greenish-black water-soaked patches on leaves and stems that spread rapidly in cool, wet weather.',
    care: 'Remove affected plants or leaves safely and avoid overhead irrigation. Seek local agricultural advice promptly.',
  },
  {
    id: 3,
    className: 'Tomato___Leaf_Mold',
    displayName: 'Leaf Mold',
    category: 'Fungal',
    symptoms:
      'Pale green or yellow patches on upper leaf surfaces with velvety olive-green to grayish mold underneath.',
    care: 'Improve ventilation, reduce leaf wetness, and avoid overcrowding.',
  },
  {
    id: 4,
    className: 'Tomato___Septoria_leaf_spot',
    displayName: 'Septoria Leaf Spot',
    category: 'Fungal',
    symptoms:
      'Numerous small circular spots with dark brown borders and light gray centers, typically starting on lower leaves.',
    care: 'Remove affected leaves, clear plant debris, and water near the soil.',
  },
  {
    id: 5,
    className: 'Tomato___Spider_mites Two-spotted_spider_mite',
    displayName: 'Two-Spotted Spider Mite',
    category: 'Pest',
    symptoms:
      'Fine yellow stippling across leaves, bronzing, and delicate webbing on leaf undersides in hot, dry conditions.',
    care: 'Inspect leaf undersides, wash foliage gently, and seek locally approved mite-control advice if needed.',
  },
  {
    id: 6,
    className: 'Tomato___Target_Spot',
    displayName: 'Target Spot',
    category: 'Fungal',
    symptoms:
      'Brown necrotic lesions with distinct concentric rings that enlarge and merge, causing early defoliation.',
    care: 'Remove affected leaves, improve airflow, and avoid overhead watering.',
  },
  {
    id: 7,
    className: 'Tomato___Tomato_Yellow_Leaf_Curl_Virus',
    displayName: 'Yellow Leaf Curl Virus',
    category: 'Viral',
    symptoms:
      'Upward curling and yellowing of leaf margins, stunted growth, and reduced fruit set transmitted by whiteflies.',
    care: 'Remove severely affected plants and manage whiteflies using locally recommended methods.',
  },
  {
    id: 8,
    className: 'Tomato___Tomato_mosaic_virus',
    displayName: 'Tomato Mosaic Virus',
    category: 'Viral',
    symptoms:
      'Mottled light-green and dark-green mosaic patterns on foliage, narrow distorted leaves, and uneven fruit ripening.',
    care: 'Remove infected plants, disinfect tools, and avoid handling healthy plants after infected ones.',
  },
  {
    id: 9,
    className: 'Tomato___healthy',
    displayName: 'Healthy Leaf',
    category: 'Healthy',
    symptoms:
      'Uniform green leaf surface free of lesions, stippling, curling, or fungal growth.',
    care: 'The leaf appears healthy. Continue regular watering, monitoring, and standard plant care.',
  },
]

export function findDiseaseByClassName(className) {
  return TOMATO_DISEASES.find((item) => item.className === className) || null
}
