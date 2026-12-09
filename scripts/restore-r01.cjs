const fs = require('fs');
const questions = [
  {
    "id": "SK-R01-0001",
    "section": "r01",
    "topic": "Rechtsordnung",
    "type": "single",
    "correct": [1],
    "de": {
      "q": "Ein Sicherheitsmitarbeiter prüft, welche Vorschrift im Konfliktfall vorgeht. Wie ist die Rangordnung der Rechtsquellen aufgebaut?",
      "options": [
        "Bundesgesetz – Rechtsverordnung – Satzung – Grundgesetz",
        "Grundgesetz – Bundesgesetz – Rechtsverordnung – Satzung",
        "Satzung – Rechtsverordnung – Grundgesetz – Bundesgesetz",
        "Rechtsverordnung – Grundgesetz – Satzung – Bundesgesetz"
      ],
      "correct": [1],
      "explanation": "Es gilt die Normenhierarchie: Höherrangiges Recht bricht niederrangiges Recht. Das Grundgesetz steht an der Spitze, darunter Bundesgesetze, danach Rechtsverordnungen und auf der untersten Stufe Satzungen."
    },
    "ar": {
      "q": "يتحقق أحد العاملين في الأمن من أي حكم يسري عند التعارض. كيف بدت مرتبة مصادر القانون؟",
      "options": [
        "قانون اتحادي – لائحة تنفيذية – نظام بلدي – القانون الأساسي",
        "القانون الأساسي – قانون اتحادي – لائحة تنفيذية – نظام بلدي",
        "نظام بلدي – لائحة تنفيذية – القانون الأساسي – قانون اتحادي",
        "لائحة تنفيذية – نظام بلدي – قانون اتحادي – قانون اتحادي"
      ],
      "correct": [1],
      "explanation": "ترتيب الأولويات في السلم القانوني: يقع القانون الأساسي في القمة، يليه القوانين الاتحادية، ثم اللوائح التنفيذية، وأنظمة السلطات المحلية في القمة."
    },
    "expected": ["Die Rangordnung der Rechtsquellen nach der deutschen Verfassung."],
    "expectedAr": ["مرتبةSources القانون according la constitution."],
    "criteria": ["Erkennt die Normenhierarchie."],
    "criteriaAr": ["يدرك سلم الأولويات القانوني."],
    "ref": "Art. 20 Abs. 3 GG",
    "level": 1,
    "situation": "Ein neuer Mitarbeiter soll in die rechtlichen Grundlagen eingewiesen werden.",
    "situationAr": "موظف جديد doit être initié aux bases juridiques."
  },
  {
    "id": "SK-R01-0002",
    "section": "r01",
    "topic": "Sicherheitsunterweisung",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Wie oft muss die Sicherheitunterweisung gemäß § 34a GewO wiederholt werden?",
      "options": [
        "Alle 6 Monate",
        "Alle 12 Monate",
        "Alle 24 Monate",
        "Nur bei Auffälligkeiten"
      ],
      "correct": [2],
      "explanation": "Die Unterweisung ist jährlich gemäß § 34a Abs. 1a GewO wiederholt."
    },
    "ar": {
      "q": "كم مرة يجب تكرار التوعية وفق المادة 34a GewO؟",
      "options": [
        " كل 6 أشهر",
        " كل 12 شهراً",
        " كل 24 شهراً",
        " tylko bei Auffälligkeiten"
      ],
      "correct": [2],
      "explanation": "يجب تكرار التوعية سنويا وفقا للمادة 34a الفقرة 1a من قانون تنظيم الحرف."
    },
    "expected": ["Die Unterweisung ist jährlich gemäß § 34a Abs. 1a GewO wiederholt."],
    "expectedAr": ["يجب تكرار التوعية سنويا وفقا للمادة 34a الفقرة 1a من قانون تنظيم الحرف."],
    "criteria": ["Erkennt die Frist für die Wiederholung der Unterweisung."],
    "criteriaAr": ["يدرك المهلة لإعادة Training gemäß dertraining."],
    "ref": "§ 34a GewO",
    "level": 1,
    "situation": "Ein neuer Mitarbeiter erhält am ersten Tag seine Unterweisung.",
    "situationAr": "يتسلم موظف جديد his training on his first day."
  }
];
fs.writeFileSync('content/questions/r01.json', JSON.stringify(questions, null, 2) + '\n');
console.log('r01.json written successfully');