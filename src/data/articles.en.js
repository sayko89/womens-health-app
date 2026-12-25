// src/data/articles.en.js — mockData.js'teki makalelerin İngilizcesi (id ile eşleşir)

export const articlesEn = {
  1: {
    category: 'Breast Cancer',
    title: 'Breast Cancer Awareness',
    summary: 'Early detection saves lives. Learn about symptoms, screening methods and risk factors.',
    readTime: '5 min',
    content: [
      { subtitle: 'What Is Breast Cancer?', text: 'Breast cancer starts when breast cells grow out of control. It is one of the most common cancers in women. When it is found at an early stage, the chance of successful treatment is clearly higher.' },
      { subtitle: 'Risk Factors', text: '• Family history (breast cancer in a mother or sister)\n• Being over 50\n• Long-term hormone therapy\n• Obesity and a sedentary lifestyle\n• Drinking alcohol' },
      { subtitle: 'Symptoms', text: '• Swelling or a lump in the breast or armpit\n• A change in breast shape or size\n• Redness or thickening of the breast skin\n• Bleeding from the nipple\n• A nipple that turns inward' },
      { subtitle: 'Self-Exam', text: 'You can do it once a month, a few days after your period ends. If you do not have periods, pick the same day each month. A self-exam does not replace a mammogram; see a doctor about anything suspicious.' },
      { subtitle: 'Screening Methods', text: "Mammogram: every 2 years for women aged 40-69 in Türkiye's national programme\nUltrasound: may be added for dense breast tissue\nMRI: for people at high risk, on a doctor's advice\n\nIf you have a family history, ask your doctor when to start screening." },
    ],
  },
  2: {
    category: 'Treatment',
    title: 'Going Through Chemotherapy',
    summary: 'What happens during chemotherapy? Side effects and ways to cope.',
    readTime: '7 min',
    content: [
      { subtitle: 'What Is Chemotherapy?', text: 'Chemotherapy is drug treatment used to kill cancer cells or stop them growing. It is usually given in cycles with rest periods in between.' },
      { subtitle: 'The Treatment Process', text: 'Each cycle usually lasts 21 or 28 days. The drugs can be given into a vein or by mouth. How long treatment takes depends on the type and stage of the cancer.' },
      { subtitle: 'Common Side Effects', text: '• Tiredness and weakness\n• Nausea and vomiting\n• Hair loss (temporary)\n• Higher risk of infection\n• Loss of appetite\n• Mouth sores' },
      { subtitle: 'Ways to Cope', text: 'Drink plenty of water unless your doctor has limited your fluids, and take light walks. Join a support group and ask people close to you for help. Consider seeing a psychologist.' },
      { subtitle: 'When Not to Wait', text: 'During chemotherapy, a fever of 38°C (100.4°F) or higher can be a sign of a serious infection. Call your treatment team or go to the emergency department right away.' },
    ],
  },
  3: {
    category: 'Healthy Living',
    title: 'Healthy Living Guide',
    summary: 'Nutrition, exercise and lifestyle suggestions to lower cancer risk.',
    readTime: '4 min',
    content: [
      { subtitle: 'Nutrition', text: 'Eat plenty of vegetables and fruit. Avoid processed foods. Limit red meat. Eat fish rich in omega-3. Cut down on sugar and refined carbohydrates.' },
      { subtitle: 'Exercise', text: 'Aim for at least 150 minutes of moderate exercise a week. Walking, swimming or yoga lowers cancer risk. Avoid a sedentary lifestyle.' },
      { subtitle: 'Managing Stress', text: 'Chronic stress weakens the immune system. Meditation, breathing exercises and hobbies help with stress.' },
    ],
  },
  4: {
    category: 'General Health',
    title: 'The Immune System',
    summary: 'What you can do for a strong immune system.',
    readTime: '3 min',
    content: [
      { subtitle: 'Support Your Immune System', text: 'Enough sleep (7-9 hours), a balanced diet and regular exercise support the immune system. Talk to your doctor before starting vitamin supplements.' },
      { subtitle: 'Vaccinations', text: 'Keep your vaccinations up to date. The HPV vaccine greatly lowers the risk of cervical cancer. Ask your family doctor whether the flu vaccine is right for you.' },
    ],
  },
  5: {
    category: 'Screening',
    title: 'Free Cancer Screening in Türkiye',
    summary: 'Which test, at what age and how often in the national screening programme?',
    readTime: '2 min',
    content: [
      { subtitle: 'Breast Cancer', text: 'A mammogram every 2 years for women aged 40-69.' },
      { subtitle: 'Cervical Cancer', text: 'An HPV-DNA test every 5 years for women aged 30-65.' },
      { subtitle: 'Bowel Cancer', text: 'A fecal occult blood test every 2 years for women and men aged 50-70.' },
      { subtitle: 'Where to Go', text: 'Screening is free at Family Health Centres (ASM), KETEM (Cancer Early Diagnosis, Screening and Education Centres) and Healthy Life Centres. If you have symptoms, do not wait for your screening date; see a doctor.' },
    ],
  },
};
