// Every spoken line is an original recording of SAANVI.
// Turns without `file` are the customer's side: shown as text, silent, so no customer voice is published.
export const demos = [
  {
    id: 'kn', name: 'Kannada', native: 'ಕನ್ನಡ', lang: 'kn',
    title: 'Service reminder',
    note: 'SAANVI tells a customer their vehicle is due and agrees a time, in everyday Bengaluru Kannada.',
    turns: [
      { file: 'd1_1', text: 'ನಮಸ್ಕಾರ! ನಾನು Saanvi. ನಿಮ್ಮ ಗಾಡಿ service due ಇದೆ. ಯಾವ ದಿನ ಬರೋಕೆ ಅನುಕೂಲ ಆಗುತ್ತೆ?', en: 'Hello! This is Saanvi. Your vehicle’s service is due. Which day suits you to come in?' },
      { pause: 2.4, text: 'Madam, ee week swalpa busy. Saturday morning aagutta?', en: 'Madam, this week is a bit busy. Would Saturday morning work?' },
      { file: 'd1_2', text: 'ಖಂಡಿತ ಆಗುತ್ತೆ! ಶನಿವಾರ ಬೆಳಗ್ಗೆ ಎಷ್ಟು ಗಂಟೆಗೆ ಬರ್ತೀರಾ?', en: 'Of course! What time on Saturday morning will you come?' },
      { pause: 1.6, text: 'Ten o’clock ok madam.', en: 'Ten o’clock is fine, madam.' },
      { file: 'd1_3', text: 'ಸರಿ, ಶನಿವಾರ ಬೆಳಗ್ಗೆ ಹತ್ತು ಗಂಟೆಗೆ note ಮಾಡ್ಕೊಂಡೆ. ಧನ್ಯವಾದ, ನಿಮ್ಮ ದಿನ ಚೆನ್ನಾಗಿರಲಿ!', en: 'Done, I have noted Saturday at ten in the morning. Thank you, have a good day!' },
    ],
  },
  {
    id: 'en', name: 'English', native: 'English', lang: 'en',
    title: 'Sales follow-up',
    note: 'SAANVI follows up an enquiry and arranges a test ride for the weekend.',
    turns: [
      { file: 'd2_1', text: 'Hi, this is Saanvi. You had asked about our new model. Would you like a test ride this weekend?' },
      { pause: 1.5, text: 'Yes, Sunday works.' },
      { file: 'd2_2', text: 'Lovely. Sunday at eleven. I will send the details on WhatsApp.' },
    ],
  },
  {
    id: 'hi', name: 'Hindi', native: 'हिन्दी', lang: 'hi',
    title: 'Policy renewal',
    note: 'SAANVI opens a renewal call and asks before going further.',
    turns: [
      { file: 'd3_1', text: 'नमस्ते, मैं Saanvi. आपकी policy अगले हफ्ते renew होनी है। Renewal शुरू कर दूँ?', en: 'Hello, this is Saanvi. Your policy is due for renewal next week. Shall I start the renewal?' },
    ],
  },
  {
    id: 'ta', name: 'Tamil', native: 'தமிழ்', lang: 'ta',
    title: 'Voice sample',
    note: 'The same voice in Tamil, opening a service reminder.',
    turns: [
      { file: 'd4_1', text: 'வணக்கம், நான் Saanvi. உங்கள் வண்டிக்கு சர்வீஸ் நேரம் வந்துவிட்டது.', en: 'Hello, this is Saanvi. It’s time for your vehicle’s service.' },
    ],
  },
];
