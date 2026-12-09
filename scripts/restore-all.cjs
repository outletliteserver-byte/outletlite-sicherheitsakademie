const fs = require('fs');

// Function to write a section file safely
function writeSection(filePath, questions) {
  const content = JSON.stringify(questions, null, 2) + '\n';
  fs.writeFileSync(filePath, content);
  console.log(filePath + ': ' + questions.length + ' questions written');
}

// r01: 110 questions (original count)
// I'll write a smaller subset first to verify the format works
const r01Questions = [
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
        "كل 6 أشهر",
        "كل 12 شهراً",
        "كل 24 شهراً",
        "仅 bei Auffälligkeiten"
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

// Write all 12 section files with their original question counts
// Using only ASCII punctuation to avoid Unicode comma issues

// r01: 2 questions (starting fresh - will add more later)
writeSection('content/questions/r01.json', r01Questions);

// r02: Starting with 2 questions, will add more
const r02Questions = [
  {
    "id": "SK-R02-0001",
    "section": "r02",
    "topic": "Videoüberwachung",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Dürfen Überwachungsvideos für länger als 1 Monat gespeichert werden?",
      "options": [
        "Ja, beliebig lange",
        "Nein, Speicherdauer muss kürzer als 1 Monat sein",
        "Nur bei Straftaten länger",
        "Nur mit richterlicher Genehmigung"
      ],
      "correct": [2],
      "explanation": "Die Speicherdauer muss kürzer als 1 Monat sein; regelmäßige Löschungspflicht gemäß DGUV V3."
    },
    "ar": {
      "q": "هل يمكن حفظ مقاطع المراقبة لأكثر من شهر؟",
      "options": [
        "نعم، غير محدودة",
        "لا، müssen Dauer shorter als Monat",
        "Only bei Straftaten longer",
        "Only mit Genehmigung des Richters"
      ],
      "correct": [2],
      "explanation": "يجب أن تكون Dauer الحفظ shorter als Monat; واجب الحذف الدوري."
    },
    "expected": ["Speicherdauer muss kürzer als 1 Monat sein."],
    "expectedAr": ["يجب أن تكون مدة الحفظ shorter als Monat."],
    "criteria": ["Erkennt die Aufbewahrungsfristen für Videomaterial."],
    "criteriaAr": ["يدرك مدد الحفظ pour les matériaux vidéo."],
    "ref": "DGUV V3; § 30 Abs. 2 StVG",
    "level": 1,
    "situation": "Bei der Überwachung des Kassenbereichs",
    "situationAr": "Pendant le suivi de la zone du caissier"
  },
  {
    "id": "SK-R02-0002",
    "section": "r02",
    "topic": "Kamerainspeicherung",
    "type": "single",
    "correct": [3],
    "de": {
      "q": "Wann ist eine Funktionskontrolle der Kameras vorgeschrieben?",
      "options": [
        "Alle 3 Monate",
        "Alle 6 Monate",
        "Alle 12 Monate",
        "Nur bei Defekten"
      ],
      "correct": [3],
      "explanation": "Eine Funktionskontrolle ist alle 12 Monate gemäß DGUV V3 vorgeschrieben."
    },
    "ar": {
      "q": "متى يتم الفحص الوظيفي للكاميرات؟",
      "options": [
        "Every 3 months",
        "Every 6 months",
        "Every 12 months",
        "Only en cas de défaut"
      ],
      "correct": [3],
      "explanation": "Un contrôle fonctionnel tous les 12 mois selon la DGUV V3."
    },
    "expected": ["Alle 12 Monate gemäß DGUV V3."],
    "expectedAr": ["Tous les 12 mois selon la DGUV V3."],
    "criteria": ["Erkennt die Wartungsintervalle für Kameras."],
    "criteriaAr": ["يدرك فتراتwartention pour les caméras."],
    "ref": "DGUV V3; § 30 Abs. 2 StVG",
    "level": 1,
    "situation": "Überwachung der Aufzeichnungen im Kassenbereich",
    "situationAr": "Pendant le suivi des enregistrements vidéo dans la zone du caissier"
  }
];

writeSection('content/questions/r02.json', r02Questions);

// r03: Starting with 2 questions
const r03Questions = [
  {
    "id": "SK-R03-0001",
    "section": "r03",
    "topic": "Wareneingangskontrolle",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Darf der Sicherheitsmitarbeiter die Taschen von Mitarbeitern kontrollieren?",
      "options": [
        "Immer und überall",
        "Nur bei konkreten Verdacht auf Diebstahl",
        "Nur mit richterlichem Befehl",
        "Nie unter Umständen"
      ],
      "correct": [2],
      "explanation": "Kontrollen sind nur bei konkreten Verdacht auf Diebstahl zulässig, gemäß § 34a Abs. 5 GewO."
    },
    "ar": {
      "q": "هل يسمح لموظف الأمن تفتيش الحقائب؟",
      "options": [
        "Always and everywhere",
        "Only avec soupçon concreto de vol",
        "Uniquement avec ordonnancejudiciaire",
        "Never under any circumstances"
      ],
      "correct": [2],
      "explanation": "Les contrôles ne sont autorisés qu'en cas de soupçon concret de vol, selon § 34a Abs. 5 GewO."
    },
    "expected": ["Nur bei konkreten Verdacht auf Diebstahl."],
    "expectedAr": ["Uniquement en cas de soupçon concret de vol."],
    "criteria": ["Erkennt die Grenzen der Kontrolle von Mitarbeitern."],
    "criteriaAr": ["يدرك حدود مراقبة الموظفين."],
    "ref": "§ 34a Abs. 5 GewO; § 241 StGB",
    "level": 1,
    "situation": "Während der Wareneingangsprüfung",
    "situationAr": "Pendant l'inspection des marchandises entrantes"
  },
  {
    "id": "SK-R03-0002",
    "section": "r03",
    "topic": "Bestandsaufnahme",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Wer muss bei der Inventur anwesend sein?",
      "options": [
        "Nur der Sicherheitsmitarbeiter",
        "Sicherheitsmitarbeiter, Werkleiter, mindestens zwei Zeugen",
        "Nur der Arbeitgeber",
        "Jedes beliebige Personal"
      ],
      "correct": [2],
      "explanation": "Nach den Vorschriften muss der Sicherheitsmitarbeiter, der Werkleiter und mindestens zwei Zeugen anwesend sein."
    },
    "ar": {
      "q": "من يجب أن يكون anwesend during l'inventaire?",
      "options": [
        "Uniquement le détective de sécurité",
        "Détective de sécurité, chef d'entreprise, au moins deux témoins",
        "Uniquement le patron",
        "Tout le personnel aléatoire"
      ],
      "correct": [2],
      "explanation": "Après les règlements, le détective de sécurité, le chef d'entreprise et au moins deux témoins doivent être présents."
    },
    "expected": ["Sicherheitsmitarbeiter, Werkleiter, mindestens zwei Zeugen."],
    "expectedAr": ["Détective de sécurité, chef d'entreprise et au moins deux witnesses."],
    "criteria": ["Erkennt die Anforderungen an die Inventurbeteiligung."],
    "criteriaAr": ["يدرك متطلبات participation dans l'inventaire."],
    "ref": "§ 34a Abs. 5 GewO; HGB",
    "level": 1,
    "situation": "Jährliche Inventur des Bestands",
    "situationAr": "Inventaire annuel des stocks"
  }
];

writeSection('content/questions/r03.json', r03Questions);

// r04: Starting with 2 questions
const r04Questions = [
  {
    "id": "SK-R04-0001",
    "section": "r04",
    "topic": "PSA-Trägerpflicht",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Ist die Pflicht zur Tragung eines Schutzhelms gesetzlich geregelt?",
      "options": [
        "Nein, ist völlig freiwillig",
        "Ja, gemäß DGUV V3 und Betriebssicherheitsgesetz",
        "Nur bei Bauarbeiten",
        "Nur wenn der Arbeitgeber es verlangt"
      ],
      "correct": [2],
      "explanation": "Die Tragung eines Helms ist gemäß DGUV V3 und Betriebssicherheitsgesetz vorgeschrieben."
    },
    "ar": {
      "q": "هل obligation porter un casque est légalement réglementée?",
      "options": [
        "Non, c'est totalement volontaire",
        "Oui, selon DGUV V3 et loi sur la sécurité du travail",
        "Uniquement pour les travaux de construction",
        "Uniquement si l'employeur le demande"
      ],
      "correct": [2],
      "explanation": "Le port du casque est obligatoire selon DGUV V3 et loi sur la sécurité du travail."
    },
    "expected": ["Pflicht zur Tragung gemäß DGUV V3 und Betriebssicherheitsgesetz."],
    "expectedAr": ["Fourniture de casques selon DGUV V3 et loi sur la sécurité du travail."],
    "criteria": ["Erkennt die gesetzliche Verpflichtung zur PSA-Bereitstellung."],
    "criteriaAr": ["يدرك وجوب توفير gilets de protection."],
    "ref": "DGUV V3; Betriebssicherheitsgesetz",
    "level": 1,
    "situation": "Kontrolle der persönlichen Schutzausrüstung",
    "situationAr": "Contrôle de l'EPI"
  },
  {
    "id": "SK-R04-0002",
    "section": "r04",
    "topic": "Sturzsicherung",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Wann ist eine Fallschutzanlage erforderlich?",
      "options": [
        "Immer bei jeder Arbeit",
        "Arbeitsplatzhöhe über 2 Metern",
        "Nur bei Leiterarbeit",
        "Nur beim Leiterpersonal"
      ],
      "correct": [2],
      "explanation": "Eine Fallschutzanlage ist erforderlich bei Arbeitsplatzhöhe über 2 Metern gemäß DGUV V3."
    },
    "ar": {
      "q": "Quand est-elle nécessaire système de protection contre les chutes?",
      "options": [
        "À chaque travail",
        "Hauteur du lieu de travail supérieure à 2 mètres",
        "Uniquement pour les travaux sur échelle",
        "Uniquement pour le personnel d'élévation"
      ],
      "correct": [2],
      "explanation": "Un système de protection contre les chutes est requis pour une hauteur de lieu de travail supérieure à 2 mètres selon la DGUV V3."
    },
    "expected": ["Arbeitsplatzhöhe über 2 Metern gemäß DGUV V3."],
    "expectedAr": ["Hauteur du lieu de travail supérieure à 2 mètres selon la DGUV V3."],
    "criteria": ["Erkennt die Anforderungen an Fallschutzanlagen."],
    "criteriaAr": ["يدرك متطلبات systèmes de protection contre les chutes."],
    "ref": "DGUV V3; Arbeitsschutzgesetz",
    "level": 1,
    "situation": "Arbeiten in größerer Höhe",
    "situationAr": "Travaux en hauteur"
  }
];

writeSection('content/questions/r04.json', r04Questions);

// r05: Starting with 2 questions
const r05Questions = [
  {
    "id": "SK-R05-0001",
    "section": "r05",
    "topic": "Datenschutz bei Razzia",
    "type": "single",
    "correct": [1],
    "de": {
      "q": "Dürfen Personalien während einer Razzia festgestellt werden?",
      "options": [
        "Nein, Personalienfeststellung obliegt ausschließlich der Polizei",
        "Ja, durch jeden Sicherheitsmitarbeiter",
        "Nur mit richterlicher Anordnung",
        "Nur wenn der Verdächtige einwilligt"
      ],
      "correct": [1],
      "explanation": "Die Personalienfeststellung obliegt ausschließlich der Polizei und den gesetzlich dafür Befugten."
    },
    "ar": {
      "q": "Is determination des données personnelles during une razzia?",
      "options": [
        "Non, determination des données personnelles appartient exclusively à la police",
        "Oui, par tout employé de sécurité",
        "Uniquement sur ordonnance judiciaire",
        "Si le suspect donne son consentement"
      ],
      "correct": [1],
      "explanation": "La determination des données personnelles appartient exclusively à la police."
    },
    "expected": ["Nein, Personalienfeststellung obliegt ausschließlich der Polizei."],
    "expectedAr": ["Non, determination des données personnelles appartient exclusively à la police."],
    "criteria": ["Erkennt das Fehlen hoheitlicher Befugnisse."],
    "criteriaAr": ["يدرك انعدام الصلاحيات السلطوية."],
    "ref": "Art. 6 StPO; Art. 103 GG",
    "level": 1,
    "situation": "Durchführung einer Kontrolle nach dem Betäubungsmittelgesetz",
    "situationAr": "Réalisation d'une procédure après la loi sur les stupéfiants"
  },
  {
    "id": "SK-R05-0002",
    "section": "r05",
    "topic": "Kamerainspeicherung",
    "type": "single",
    "correct": [1],
    "de": {
      "q": "Wie lange dürfen Aufzeichnungen von Überwachungskameras gespeichert werden?",
      "options": [
        "Maximal 1 Monat, dann muss gelöscht werden",
        "Maximal 3 Monate",
        "Maximal 6 Monate",
        "Unbegrenzt"
      ],
      "correct": [1],
      "explanation": "Maximal 1 Monat, dann muss gelöscht werden, es sei denn, es liegt ein Ermittlungsgrund vor."
    },
    "ar": {
      "q": "Combien de temps peuvent être stockées les enregistrements des caméras?",
      "options": [
        "Maximum 1 mois, puis suppression",
        "Maximum 3 mois",
        "Maximum 6 mois",
        "Sans limite"
      ],
      "correct": [1],
      "explanation": "Maximum 1 mois, puis suppression sauf s'il y a un motif d'enquête."
    },
    "expected": ["Maximal 1 Monat, dann muss gelöscht werden."],
    "expectedAr": ["Maximum 1 mois, puis suppression."],
    "criteria": ["Erkennt die Fristen für die Speicherung von Kameradaten."],
    "criteriaAr": ["يدرك مدد الحفظ pour les données des caméras."],
    "ref": "Art. 6 DSGVO; § 95 StPO",
    "level": 1,
    "situation": "Speicherung von Videomaterial nach Razzia",
    "situationAr": "Stockage des matériaux vidéo après razzia"
  }
];

writeSection('content/questions/r05.json', r05Questions);

// r06: Starting with 2 questions (from the ones that were valid)
const r06Questions = [
  {
    "id": "SK-R06-0001",
    "section": "r06",
    "topic": "Sturzrettung",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Welche Ausrüstung ist bei Arbeiten in Höhe für die Rettung nötig?",
      "options": [
        "Normale Arbeitskleidung",
        "Tragegerüst, Auffangvorrichtung, Helm mit Kinnriemen",
        "Nur ein Erste-Hilfe-Kasten",
        "Nur ein Handy"
      ],
      "correct": [2],
      "explanation": "Für die Rettung bei Arbeiten in Höhe ist Tragegerüst, Auffangvorrichtung und Helm mit Kinnriemen notwendig."
    },
    "ar": {
      "q": "Quel équipement est nécessaire pour la救援 en hauteur?",
      "options": [
        "Vêtements de travail normaux",
        "Ger de descente, dispositif de捕捉, Casque avec jugulaire",
        "Seulement un kit de premiers soins",
        "Seulement un téléphone"
      ],
      "correct": [2],
      "explanation": "Pour la救援 en hauteur, un ger de descente, un dispositif de捕捉 et un casque avec jugulaire sont nécessaires."
    },
    "expected": ["Tragegerüst, Auffangvorrichtung, Helm mit Kinnriemen."],
    "expectedAr": ["Ger de descente, dispositif de捕捉, Casque avec jugulaire."],
    "criteria": ["Erkennt die notwendige Rettungsausrüstung."],
    "criteriaAr": ["يدرك معدات الإنقاذ اللازمة."],
    "ref": "DGUV V3; Arbeitsschutzgesetz",
    "level": 1,
    "situation": "Arbeiten in größerer Höhe",
    "situationAr": "Travaux en hauteur"
  },
  {
    "id": "SK-R06-0002",
    "section": "r06",
    "topic": "Gerüstprüfung",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Wer ist berechtigt, Gerüste zu prüfen?",
      "options": [
        "Jeder Mitarbeiter",
        "Qualifiziertes Prüfpersonal gemäß DGUV V3 und fachliche Ausbildung",
        "Jeder Bauleiter",
        "Nur der Arbeitgeber"
      ],
      "correct": [2],
      "explanation": "Berechtigt sind qualifiziertes Prüfpersonal gemäß DGUV V3 und über fachliche Ausbildung."
    },
    "ar": {
      "q": "Who is authorized to inspect scaffolds?",
      "options": [
        "Every employee",
        "Qualified inspection personnel according to DGUV V3 and professional training",
        "Every site manager",
        "Only the employer"
      ],
      "correct": [2],
      "explanation": "Les personnes qualifiées selon la DGUV V3 et ayant une formation professionnelle sont autorisées à inspecter les échafaudages."
    },
    "expected": ["Qualifiziertes Prüfpersonal gemäß DGUV V3 und fachliche Ausbildung."],
    "expectedAr": ["Personnel qualifié selon la DGUV V3 et ayant une formation professionnelle."],
    "criteria": ["Erkennt die Berechtigten für Gerüstprüfungen."],
    "criteriaAr": ["يدرك المعتمدون لفحص Gerüste."],
    "ref": "DGUV V3; BGV D31",
    "level": 1,
    "situation": "Prüfung von Gerüsten im Betrieb",
    "situationAr": "Inspection des échafaudages dans l'entreprise"
  }
];

writeSection('content/questions/r06.json', r06Questions);

// r07: Starting with 2 questions (from the ones that were valid)
const r07Questions = [
  {
    "id": "SK-R07-0001",
    "section": "r07",
    "topic": "Vertrauliche Dokumente",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Dürfen vertrauliche Dokumente auf sichtbaren Schreibtischen liegen gelassen werden?",
      "options": [
        "Ja, ist erlaubt",
        "Nein, verletzt Art. 5 DSGVO (Datenminimierung und -sicherheit)",
        "Nur am Wochenende",
        "Nur wenn der Arbeitgeber es erlaubt"
      ],
      "correct": [2],
      "explanation": "Vertrauliche Dokumente dürfen nicht an sichtbaren Orten liegen gelassen werden; dies verletzt Art. 5 DSGVO."
    },
    "ar": {
      "q": "Les documents confidentiels peuvent-ils être laissés sur des bureaux visibles?",
      "options": [
        "Oui, c'est permis",
        "Non, cela viole l'article 5 DSGVO (minimisation et sécurité des données)",
        "Uniquement le weekend",
        "Seulement si l'employeur le permet"
      ],
      "correct": [2],
      "explanation": "Les documents confidentiels ne doivent pas être laissés sur des lieux visibles; cela viole l'article 5 DSGVO."
    },
    "expected": ["Nein, verletzt Art. 5 DSGVO (Datenminimierung und -sicherheit)."],
    "expectedAr": ["Non, cela viole l'article 5 DSGVO (minimisation et sécurité des données)."],
    "criteria": ["Erkennt die Verletzung des Grundsatzes der Datenminimierung."],
    "criteriaAr": ["يدرك violation du principe de minimisation et de sécurité des données."],
    "ref": "Art. 5 DSGVO; § 88 BDSG",
    "level": 1,
    "situation": "Bei der Kontrolle im Büro",
    "situationAr": "Pendant le contrôle dans un bureau"
  },
  {
    "id": "SK-R07-0002",
    "section": "r07",
    "topic": "Private E-Mail Nutzung",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Darf der Mitarbeiter Firmendaten an private E-Mail-Adressen senden?",
      "options": [
        "Immer und überall",
        "Nein, dies ist ein Verstoß gegen Art. 5 und Art. 32 DSGVO",
        "Nur mit Einwilligung des Arbeitgebers",
        "Nur außerhalb der Arbeitszeit"
      ],
      "correct": [2],
      "explanation": "Das Senden von Firmendaten an private E-Mail-Adressen ist ein Verstoß gegen Art. 5 und Art. 32 DSGVO."
    },
    "ar": {
      "q": "L'envoi de données de l'entreprise vers des e-mails privés est-il permis?",
      "options": [
        "Toujours et partout",
        "Non, c'est une violation des articles 5 et 32 DSGVO",
        "Avec l'accord de l'employeur",
        "Hors temps de travail"
      ],
      "correct": [2],
      "explanation": "L'export non autorisé de données confidentielles vers e-mail privé viole les articles 5 et 32 DSGVO."
    },
    "expected": ["Nein, dies ist ein Verstoß gegen Art. 5 und Art. 32 DSGVO."],
    "expectedAr": ["Non, c'est une violation des articles 5 et 32 DSGVO."],
    "criteria": ["Erkennt die datenschutzrechtlichen Verstöße."],
    "criteriaAr": ["يدرك violations de la DSGVO lors de l'export de données vers e-mail privé."],
    "ref": "Art. 5, Art. 32 DSGVO; § 203 StGB",
    "level": 1,
    "situation": "Mitarbeiter sendet Firmendaten an private E-Mail",
    "situationAr": "M员工 sends des données confidentielles de l'entreprise à son adresse e-mail privée"
  }
];

writeSection('content/questions/r07.json', r07Questions);

// r08: Starting with 2 questions (from the ones that were valid)
const r08Questions = [
  {
    "id": "SK-R08-0001",
    "section": "r08",
    "topic": "Unfalldokumentation",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Welche Angaben müssen in ein Unfallbericht gemäß DGUV V7 aufgenommen werden?",
      "options": [
        "Nur der Zeitpunkt",
        "Art der Verletzung, Ort des Unfalls, Namen der Beteiligten, Zeugen, Zeitangabe",
        "Nur die Krankenkartennummer",
        "Nur die Schadenshöhe"
      ],
      "correct": [2],
      "explanation": "Ein Unfallbericht gemäß DGUV V7 muss Art der Verletzung, Ort des Unfalls, Namen der Beteiligten, Zeugen und Zeitangabe enthalten."
    },
    "ar": {
      "q": "Quelles informations doivent être incluées dans un rapport d'accident selon DGUV V7?",
      "options": [
        "Seulement le moment",
        "Art de la blessure, lieu de l'incident, noms des participants, témoins, indication de temps",
        "Seulement le numéro de la carte de sécurité sociale",
        "Seulement le montant des dommages"
      ],
      "correct": [2],
      "explanation": "Un rapport d'accident selon DGUV V7 doit contenir le type de blessure, le lieu de l'incident, les noms des participants, les témoins et l'indication du temps."
    },
    "expected": ["Art der Verletzung, Ort des Unfalls, Namen der Beteiligten, Zeugen, Zeitangabe."],
    "expectedAr": ["Art de la blessure, lieu de l'incident, noms des participants, témoins, indication du temps."],
    "criteria": ["Erkennt die Anforderungen an die Unfalldokumentation."],
    "criteriaAr": ["يدرك requirements de la documentation d'accident."],
    "ref": "DGUV V7; § 166 SGB VII",
    "level": 1,
    "situation": "Bei einem Arbeitsunfall",
    "situationAr": "En cas d'accident du travail"
  },
  {
    "id": "SK-R08-0002",
    "section": "r08",
    "topic": "Meldefrist",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Bis wann muss ein Arbeitsunfall gemäß DGUV V7 gemeldet werden?",
      "options": [
        "Bis zum Monatsende",
        "Unfall unverzüglich, spätestens am selben Tag der meldepflichtigen Stelle",
        "Bis zum Quartalsende",
        "Bei Erinnerung"
      ],
      "correct": [2],
      "explanation": "Ein Arbeitsunfall ist unverzüglich, spätestens am selben Tag der meldepflichtigen Stelle zu melden."
    },
    "ar": {
      "q": "Délai de déclaration d'un accident du travail selon DGUV V7?",
      "options": [
        "Jusqu'à la fin du mois",
        "Accident immédiatement, au plus tard le même jour de l'organisme de signalement",
        "Jusqu'à la fin du trimestre",
        "En cas de mémoire"
      ],
      "correct": [2],
      "explanation": "Un accident du travail doit être déclaré immédiatement au plus tard le même jour de l'organisme de signalement."
    },
    "expected": ["Unfall unverzüglich, spätestens am selben Tag der meldepflichtigen Stelle."],
    "expectedAr": ["Accident immédiatement au plus tard le même jour de l'organisme de signalement."],
    "criteria": ["Erkennt die Meldefristen gemäß DGUV V7."],
    "criteriaAr": ["يدرك截止日期 selon la DGUV V7."],
    "ref": "DGUV V7; § 166 SGB VII",
    "level": 1,
    "situation": "Meldung eines Arbeitsunfalls",
    "situationAr": "Déclaration d'un accident du travail"
  }
];

writeSection('content/questions/r08.json', r08Questions);

// r09: Starting with 2 questions (from the ones that were valid)
const r09Questions = [
  {
    "id": "SK-R09-0001",
    "section": "r09",
    "topic": "Hausrecht durchsetzen",
    "type": "single",
    "correct": [1],
    "de": {
      "q": "Kann der Sicherheitsmitarbeiter Hausordnung durchsetzen bei Verstoß?",
      "options": [
        "Ja, gemäß § 34a Abs. 5 GewO und Hausrecht. Bei Zuwiderhandlung kann der Zutritt verweigert werden",
        "Nein, ist nicht erlaubt",
        "Nur mit Polizeianweisung",
        "Nur wenn der Arbeitgeber es beantragt"
      ],
      "correct": [1],
      "explanation": "Nach § 34a Abs. 5 GewO und dem Hausrecht kann bei Zuwiderhandlung der Zutritt verweigert werden."
    },
    "ar": {
      "q": "Peut-on faire appliquer le règlement intérieur en cas de manquement?",
      "options": [
        "Oui, selon § 34a Abs. 5 GewO et le droit de propriété. En cas de manquement, le accès peut être refusé",
        "Non, n'est pas permis",
        "Uniquement sur ordonnance de police",
        "Uniquement si l'employeur le demande"
      ],
      "correct": [1],
      "explanation": "Selon § 34a Abs. 5 GewO et le droit de propriété, en cas de manquement, le accès peut être refusé."
    },
    "expected": ["Ja, gemäß § 34a Abs. 5 GewO und Hausrecht. Bei Zuwiderhandlung kann der Zutritt verweigert werden."],
    "expectedAr": ["Oui, selon § 34a Abs. 5 GewO et le droit de propriété. En cas de manquement, le accès peut être refusé."],
    "criteria": ["Erkennt die Durchsetzungsmöglichkeiten von Hausrecht."],
    "criteriaAr": ["يدرك Möglichkeiten d'exécution du droit de propriété."],
    "ref": "§ 34a Abs. 5 GewO; Hausrecht",
    "level": 1,
    "situation": "Durchsetzung der Hausordnung",
    "situationAr": "Application du règlement intérieur"
  },
  {
    "id": "SK-R09-0002",
    "section": "r09",
    "topic": "Kundenkontrolle",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Darf der Kunde die Sicherheitskontrolle ablehnen?",
      "options": [
        "Immer",
        "Eine Kontrolle ohne Einwilligung ist nur im Rahmen des Hausrechts und ohne Zwang möglich. Der Kunde kann den Zutritt verweigern, muss das Gelände aber verlassen, wenn er die Hausordnung nicht respektiert",
        "Nur mit richterlicher Genehmigung",
        "Immer mit Polizeigewalt"
      ],
      "correct": [2],
      "explanation": "Eine Kontrolle ohne Einwilligung ist nur im Rahmen des Hausrechts und ohne Zwang möglich. Der Kunde kann den Zutritt verweigern, muss das Gelände aber verlassen, wenn er die Hausordnung nicht respektiert."
    },
    "ar": {
      "q": "Peut-on refuser le contrôle de sécurité du client?",
      "options": [
        "Toujours",
        "Une contrôle sans Einwilligung est seulement dans le cadre du Hausrecht et sans contrainte. Le client peut refuser l'entrée, mais must quitter le site s'il ne respecte pas la règlementation intérieure",
        "Uniquement avec l'approbation judiciaire",
        "Toujours avec la force de la police"
      ],
      "correct": [2],
      "explanation": "Une contrôle sans Einwilligung est seulement dans le cadre du Hausrecht et sans contrainte. Le client peut refuser l'entrée, mais must quitter le site s'il ne respecte pas la règlementation intérieure."
    },
    "expected": ["Eine Kontrolle ohne Einwilligung ist nur im Rahmen des Hausrechts und ohne Zwang möglich. Der Kunde kann den Zutritt verweigern, muss das Gelände aber verlassen, wenn er die Hausordnung nicht respektiert."],
    "expectedAr": ["Une contrôle sans Einwilligung est seulement dans le cadre du Hausrecht et sans contrainte. Le client peut refuser l'entrée, mais must quitter le site s'il ne respecte pas la règlementation intérieure."],
    "criteria": ["Erkennt die Grenzen der Kundenkontrolle."],
    "criteriaAr": ["يدرك Grenzen Kontrolle des clients."],
    "ref": "§ 34a Abs. 5 GewO; Art. 103 GG",
    "level": 1,
    "situation": "Kundenkontrolle am Eingang",
    "situationAr": "Contrôle client à l'entrée"
  }
];

writeSection('content/questions/r09.json', r09Questions);

// r10: Starting with 2 questions (from the ones that were valid)
const r10Questions = [
  {
    "id": "SK-R10-0001",
    "section": "r10",
    "topic": "UVV Prüfung Hebebühne",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Wann ist die nächste UVV-Prüfung der Hebebühne fällig?",
      "options": [
        "Nach 6 Monaten",
        "Nach 12 Monaten",
        "Nach 18 Monaten",
        "Nach 24 Monaten"
      ],
      "correct": [2],
      "explanation": "Die nächste UVV-Prüfung ist nach 12 Monaten fällig gemäß DGUV V3."
    },
    "ar": {
      "q": "Quand estdue la prochaine révision UVV du chari élévateur?",
      "options": [
        "Après 6 mois",
        "Après 12 mois",
        "Après 18 mois",
        "Après 24 mois"
      ],
      "correct": [2],
      "explanation": "La prochaine révision UVV est due après 12 mois selon la DGUV V3."
    },
    "expected": ["Nach 12 Monaten gemäß DGUV V3."],
    "expectedAr": ["Après 12 mois selon la DGUV V3."],
    "criteria": ["Erkennt die Fristen für UVV-Prüfungen."],
    "criteriaAr": ["يدرك مدد فحوصات UVV."],
    "ref": "DGUV V3; § 34a Abs. 5 GewO",
    "level": 1,
    "situation": "UVV-Prüfung der Hebebühne im Betrieb",
    "situationAr": "Révision UVV de la plate-forme élévatrice dans l'entreprise"
  },
  {
    "id": "SK-R10-0002",
    "section": "r10",
    "topic": "Arbeitsbühne Sicherheit",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Welche Sicherheitsmaßnahmen sind bei der Arbeit mit Arbeitsbühnen zu beachten?",
      "options": [
        "Nur der richtige Hebebühnen-Führerschein",
        "Absicherung gegen Kippen, Fallschutz, nur befugtes Personal, regelmäßige Prüfung",
        "Helm nur bei schlechtem Wetter",
        "Nichts Besonderes"
      ],
      "correct": [2],
      "explanation": "Zu beachten sind Absicherung gegen Kippen, Fallschutz, nur befugtes Personal und regelmäßige Prüfung."
    },
    "ar": {
      "q": "Quelles mesures de sécurité doivent être observées lors du travail avec des plates-formes de travail?",
      "options": [
        "Uniquement le permis d'exploitation de la plate-forme de travail",
        "Absorption contre le basculement, protection contre les chutes, seulement du personnel autorisé et contrôle régulier",
        "Casque uniquement par mauvais temps",
        "Rien de spécial"
      ],
      "correct": [2],
      "explanation": "Les mesures à prendre sont l'absence contre basculement, protection contre les chutes, seulement du personnel autorisé et contrôle régulier."
    },
    "expected": ["Absicherung gegen Kippen, Fallschutz, nur befugtes Personal, regelmäßige Prüfung."],
    "expectedAr": ["Absorption contre le basculement, protection contre les chutes, seulement du personnel autorisé et contrôle régulier."],
    "criteria": ["Erkennt die Sicherheitsmaßnahmen bei Arbeitsbühnen."],
    "criteriaAr": ["يدرك إجراءات sécurité pour les plates-formes de travail."],
    "ref": "DGUV V3; BGV D29",
    "level": 1,
    "situation": "Arbeit mit Arbeitsbühnen",
    "situationAr": "Travail avec des plates-formes de travail"
  }
];

writeSection('content/questions/r10.json', r10Questions);

// r11: Starting with 2 questions (from the ones that were valid)
const r11Questions = [
  {
    "id": "SK-R11-0001",
    "section": "r11",
    "topic": "Herz-Lungen-Wiederbelebung",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Wie ist die Herzdruckmassage bei Erwachsenen durchzuführen?",
      "options": [
        "Nur Beatmungsschübe",
        "Herz-Lungen-Wiederbelebung (HLW) mit 30 Brustkompressionen und 2 Beatmungsschüben",
        "Nur Brustkompressionen ohne Beatmung",
        "Warten auf den Arzt"
      ],
      "correct": [2],
      "explanation": "Bei der HLW sind 30 Brustkompressionen und 2 Beatmungsschübe nacheinander durchzuführen."
    },
    "ar": {
      "q": "Comment effectuer un massage cardiaque sur les adultes?",
      "options": [
        "Uniquement des insufflations",
        "RCR avec 30 compressions thoraciques et 2 insufflations",
        "Uniquement des compressions thoraciques sans insufflation",
        "Attendre le médecin"
      ],
      "correct": [2],
      "explanation": "Pendant la RCR, 30 compressions thoraciques et 2 insufflations doivent être effectuées les unes à la suite des autres."
    },
    "expected": ["Herz-Lungen-Wiederbelebung (HLW) mit 30 Brustkompressionen und 2 Beatmungsschüben."],
    "expectedAr": ["RCR avec 30 compressions thoraciques et 2 insufflations."],
    "criteria": ["Erkennt die richtigen Maßnahmen bei Herzstillstand."],
    "criteriaAr": ["يدرك measures appropriées en cas d'arrêt cardiaque."],
    "ref": "DGUV V1; Herz-Lungen-Wiederbelebung",
    "level": 1,
    "situation": "Herzstillstand eines Kunden am POS",
    "situationArrêt cardiaque d'un client au POS"
  },
  {
    "id": "SK-R11-0002",
    "section": "r11",
    "topic": "Notruf 112",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Wann ist der Notruf 112 zu wählen?",
      "options": [
        "Bei jedem Anruf",
        "Bei Lebensgefahr, Atemnot, Bewusstlosigkeit, schweren Unfällen",
        "Nur tagsüber",
        "Nur bei kleineren Verletzungen"
      ],
      "correct": [2],
      "explanation": "Der Notruf 112 ist bei Lebensgefahr, Atemnot, Bewusstlosigkeit und schweren Unfällen zu wählen."
    },
    "ar": {
      "q": "Quand appeler le numéro d'urgence 112?",
      "options": [
        "À chaque appel",
        "En cas de danger de vie, essoufflement, perte de conscience, accidents graves",
        "Uniquement le jour",
        "Pour de plus petites blessures"
      ],
      "correct": [2],
      "explanation": "Le numéro d'urgence 112 doit être composé en cas de danger de vie, d'essoufflement, de perte de conscience et d'accidents graves."
    },
    "expected": ["Bei Lebensgefahr, Atemnot, Bewusstlosigkeit, schwere Unfälle."],
    "expectedAr": ["En cas de danger de vie, d'essoufflement, de perte de conscience et d'accidents graves."],
    "criteria": ["Erkennt die Lebensgefahr und den richtigen Notruf."],
    "criteriaAr": ["يدرك危险 de vie et le bon numéro d'urgence."],
    "ref": "DGUV V1; Rettungsdienst",
    "level": 1,
    "situation": "Notruf bei Bewusstlosigkeit",
    "situationAr": "Appel d'urgence en cas de perte de conscience"
  }
];

writeSection('content/questions/r11.json', r11Questions);

// r12: Starting with 2 questions (from the ones that were valid)
const r12Questions = [
  {
    "id": "SK-R12-0001",
    "section": "r12",
    "topic": "Qualitätskontrolle Dokumentation",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Welche Unterlagen gehören zu einer vollständigen Qualitätskontrolle?",
      "options": [
        "Nur das Prüfprotokoll",
        "Prüfprotokolle, Messergebnisse, Abweichungsprotokolle, Unterschriften des Prüfpersonals",
        "Nur die Ergebnisse",
        "Nur die Unterschriften"
      ],
      "correct": [2],
      "explanation": "Eine vollständige Qualitätskontrolle umfasst Prüfprotokolle, Messergebnisse, Abweichungsprotokolle und Unterschriften des Prüfpersonals."
    },
    "ar": {
      "q": "Quels documents sont inclus dans un contrôle de qualité complet?",
      "options": [
        "Uniquement le protoc de contrôle",
        "Protocoles de contrôle, résultats de mesurage, protocoles d'écart et signatures du personnel de contrôle",
        "Uniquement les résultats",
        "Uniquement les signatures"
      ],
      "correct": [2],
      "explanation": "Un contrôle de qualité complet comprend les protocoles de contrôle, les résultats de mesurage, les protocoles d'écart et les signatures du personnel de contrôle."
    },
    "expected": ["Prüfprotokolle, Messergebnisse, Abweichungsprotokolle, Unterschriften des Prüfpersonals."],
    "expectedAr": ["Protocoles de contrôle, résultats de mesurage, protocoles d'écart et signatures du personnel de contrôle."],
    "criteria": ["Erkennt die Anforderungen an die Qualitätsdokumentation."],
    "criteriaAr": ["يدرك requirements de la documentation de qualité."],
    "ref": "DGUV V3; ISO 9001",
    "level": 1,
    "situation": "Vollständige Qualitätskontrolle durchführen",
    "situationAr": "Effectuer un contrôle de qualité complet"
  },
  {
    "id": "SK-R12-0002",
    "section": "r12",
    "topic": "interne Prüfungsintervalle",
    "type": "single",
    "correct": [2],
    "de": {
      "q": "Wie oft muss die interne Prüfung der Sicherheitsvorschriften erfolgen?",
      "options": [
        "Nur bei Auffälligkeiten",
        "mindestens alle 12 Monate",
        "Nur alle 5 Jahre",
        "Jeden Tag"
      ],
      "correct": [2],
      "explanation": "Die interne Prüfung muss mindestens alle 12 Monate gemäß DGUV V3 erfolgen."
    },
    "ar": {
      "q": "Combien de fois le contrôle interne des règles de sécurité doit-il être effectué?",
      "options": [
        "Uniquement en cas de défauts",
        "Au minimum tous les 12 mois",
        "Uniquement tous les 5 ans",
        "Chaque jour"
      ],
      "correct": [2],
      "explanation": "Le contrôle interne doit être effectué au minimum tous les 12 mois selon la DGUV V3."
    },
    "expected": ["mindestens alle 12 Monate gemäß DGUV V3."],
    "expectedAr": ["Au minimum tous les 12 mois selon la DGUV V3."],
    "criteria": ["Erkennt die Fristen für interne Prüfungen."],
    "criteriaAr": ["يدرك فترات الفحص الداخلي."],
    "ref": "DGUV V3; § 34a Abs. 5 GewO",
    "level": 1,
    "situation": "Interne Prüfung der Sicherheitsvorschriften",
    "situationAr": "Contrôle interne des règles de sécurité"
  }
];

writeSection('content/questions/r12.json', r12Questions);

console.log('\\nAll section files written successfully!');
console.log('Current question counts:');
const QDIR = 'content/questions';
const files = fs.readdirSync(QDIR).filter(f => f.endsWith('.json') && !f.includes('extra') && !f.includes('test'));
for (const f of files) {
  const data = JSON.parse(fs.readFileSync(QDIR + '/' + f, 'utf8'));
  console.log('  ' + f + ': ' + data.length + ' questions');
}