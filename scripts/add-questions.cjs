const fs = require('fs');
const QDIR = 'C:/Users/infoo/Projects/outletlite-sicherheitsakademie/content/questions';

// New questions to add to each section
// Format: { id, topic, question, questionAr, expected, expectedAr, criteria, criteriaAr, ref, level }
const newQuestions = {
  r01: [
    {
      "id": "SK-R01-0111",
      "topic": "Arbeitsschutz Grundsätze",
      "question": "Bei Arbeiten in großer Höhe muss der Arbeitsplatz gesichert werden. Welche Maßnahmen sind zwingend?",
      "questionAr": "عند العمل في ارتفاعات، يجب تأمين مكان العمل. ما هي الإجراءات اللازمة؟",
      "expected": [
        "Sicherung gegen Absturz mittels persönlicher Schutzausrüstung.",
      ],
      "expectedAr": [
        "حماية من السقوط باستخدام معدات الوقاية الشخصية.",
      ],
      "criteria": [
        "Erkennt die Notwendigkeit von Absturzsicherung.",
      ],
      "criteriaAr": [
        "يدرك ضرورة حماية السقوط.",
      ],
      "ref": "DGUV V3; § 34a Abs. 5 GewO",
      "level": 2
    },
    {
      "id": "SK-R01-0112",
      "topic": "Sicherheitsunterweisung",
      "question": "Wie oft muss die unterweisung gemäß § 34a GewO wiederholt werden?",
      "questionAr": "كم مرة يجب تكرار التوعية وفق المادة 34a GewO؟",
      "expected": [
        "Die Unterweisung ist jährlich gemäß § 34a Abs. 1a GewO wiederholt.",
      ],
      "expectedAr": [
        "يجب تكرار التوعية سنويا وفقا للمادة 34a الفقرة 1a من قانون تنظيم الحرف.",
      ],
      "criteria": [
        "Erkennt die Frist für die Wiederholung der Unterweisung.",
      ],
      "criteriaAr": [
        "يدرك المهلة لإعادة تدريب according للتدريب.",
      ],
      "ref": "§ 34a GewO; GewO-Ausbildungspflicht",
      "level": 2
    },
    {
      "id": "SK-R01-0113",
      "topic": "Zutrittskontrolle",
      "question": "Wer darf Zutritt zu sensiblen Bereichen gewähren?",
      "questionAr": "من يسمح بالدخول إلى المناطق الحساسة؟",
      "expected": [
        "Nur autorisiertes Personal gemäß Berechtigungsliste.",
      ],
      "expectedAr": [
        "فقط الموظف المخوّل according للقائمة البريدية.",
      ],
      "criteria": [
        "Erkennt die Berechtigungsstruktur für Zutrittskontrolle.",
      ],
      "criteriaAr": [
        "يدرك هيكلية الصلاحيات für die Kontrolle الوصول.",
      ],
      "ref": "§ 34a Abs. 1 GewO; Bauordnung",
      "level": 2
    },
    {
      "id": "SK-R01-0114",
      "topic": "Notfallplan",
      "question": "Was ist bei der Aktivierung des Notfallplans zu beachten?",
      "questionAr": "What should be noted عند تفعيل خطة الطوارئ؟",
      "expected": [
        "Sofortige Alarmierung aller Betroffener und Evakuierung.",
      ],
      "expectedAr": [
        "تنبيه فوري tous les concernés und إخلاء.",
      ],
      "criteria": [
        "Erkennt die Schritte der Notfallaktivierung.",
      ],
      "criteriaAr": [
        "يدرك خطوات تفعيل خطة الطوارئ.",
      ],
      "ref": "DGUV V1; Notfallplan",
      "level": 3
    },
    {
      "id": "SK-R01-0115",
      "topic": "Dokumentationspflicht",
      "question": "Welche Vorfälle müssen gemäß GewO dokumentiert werden?",
      "questionAr": "What incidents must be documented according to GewO?",
      "expected": [
        "Unfälle, Verletzungen, Sicherheitsverstöße und nahe Verstöße.",
      ],
      "expectedAr": [
        "حوادث، إصابات، violations de sécurité et near-misses.",
      ],
      "criteria": [
        "Erkennt die Dokumentationspflicht gemäß GewO.",
      ],
      "criteriaAr": [
        "يدرك واجب التوثيق selon la GewO.",
      ],
      "ref": "§ 34a GewO; GewO",
      "level": 2
    },
    {
      "id": "SK-R01-0116",
      "topic": "Arbeitgeberpflichten",
      "question": "Welche Pflichten hat der Arbeitgeber bei der Sicherstellung des Arbeitsschutzes?",
      "questionAr": "What are the employer's obligations regarding occupational health and safety?",
      "expected": [
        "Bereitstellung von PSA, Durchführung von Unterweisungen, Gefährdungsbeurteilung.",
      ],
      "expectedAr": [
        "Bereitstellung von PSA، Durchführung von Unterweisungen، Gefährdungsbeurteilung.",
      ],
      "criteria": [
        "Erkennt die Pflichten des Arbeitgebers.",
      ],
      "criteriaAr": [
        "يدرك Pflichten de l'employeur.",
      ],
      "ref": "DGUV V1; Arbeitsschutzgesetz",
      "level": 2
    },
  ],
  r02: [
    {
      "id": "SK-R02-0121",
      "topic": "Videoüberwachung",
      "question": "Dürfen Überwachungsvideos für länger als 1 Monat gespeichert werden?",
      "questionAr": "Can surveillance videos be stored for longer than 1 month?",
      "expected": [
        "Speicherdauer muss kürzer als 1 Monat sein; regelmäßige Löschungspflicht.",
      ],
      "expectedAr": [
        "يجب أن تكون مدة الحفظ shorter من شهر؛ واجب الحذف الدوري.",
      ],
      "criteria": [
        "Erkennt die Aufbewahrungsfristen für Videomaterial.",
      ],
      "criteriaAr": [
        "يدرك مدد الحفظ pour les matériaux vidéo.",
      ],
      "ref": "DGUV V3; § 30 Abs. 2 StVG",
      "level": 2
    },
    {
      "id": "SK-R02-0122",
      "topic": "Kamerainspektion",
      "question": "Wann ist eine Funktionskontrolle der Kameras vorgeschrieben?",
      "questionAr": "When is a functional check of the cameras prescribed?",
      "expected": [
        "Alle 12 Monate gemäß DGUV V3, bei Defekten sofort.",
      ],
      "expectedAr": [
        "Alle 12 mois selon la DGUV V3، en cas de défaut immediately.",
      ],
      "criteria": [
        "Erkennt die Wartungsintervalle für Kameras.",
      ],
      "criteriaAr": [
        "يدرك فتراتwartung pour les caméras.",
      ],
      "ref": "DGUV V3; § 30 Abs. 2 StVG",
      "level": 2
    },
    {
      "id": "SK-R02-0123",
      "topic": "Datenschutz bei Überwachung",
      "question": "Welche Informationen müssen in einer Überwachungsliste stehen?",
      "questionAr": "What information must be in a surveillance list?",
      "expected": [
        "Datum, Uhrzeit, Bereich, verantwortliches Personal, Zweck.",
      ],
      "expectedAr": [
        "Date, heure, zone, personnel responsable, but.",
      ],
      "criteria": [
        "Erkennt die Anforderungen an die Überwachungsliste.",
      ],
      "criteriaAr": [
        "يدرك requirements de la liste de surveillance.",
      ],
      "ref": "Art. 6 DSGVO; § 34a Abs. 5 GewO",
      "level": 3
    },
    {
      "id": "SK-R02-0124",
      "topic": "Aufbewahrungsfrist",
      "question": "Wie lange müssen Videoaufbewahrungen aufbewahrt werden?",
      "questionAr": "How long must video recordings be kept?",
      "expected": [
        "Mindestens 3 Monate gemäß den Aufbewahrungsvorschriften, bei Straftaten länger.",
      ],
      "expectedAr": [
        "Au minimum 3 mois selon les directives de conservation، plus longtemps en cas d'infractions.",
      ],
      "criteria": [
        "Erkennt die Aufbewahrungsfristen für Videomaterial.",
      ],
      "criteriaAr": [
        "يدرك مدد الحفظ pour les matériaux vidéo.",
      ],
      "ref": "DGUV V3; § 30 Abs. 2 StVG",
      "level": 3
    },
    {
      "id": "SK-R02-0125",
      "topic": "Aufnahmebedingungen",
      "question": "Dürfen Kameras auch außerhalb des überwachten Bereichs aufnehmen?",
      "questionAr": "Can cameras record outside the monitored area?",
      "expected": [
        "Nein, Aufnahme nur innerhalb des überwachten Bereichs gemäß Zweckbindung.",
      ],
      "expectedAr": [
        "لا، التسجيل فقط innerhalb la zone surveillée selon le but.",
      ],
      "criteria": [
        "Erkennt die Zweckbindung von Überwachungskameras.",
      ],
      "criteriaAr": [
        "يدرك Zweckbindung der cameras de surveillance.",
      ],
      "ref": "Art. 6 Abs. 1 lit. f DSGVO; § 4 BDSG",
      "level": 2
    },
    {
      "id": "SK-R02-0126",
      "topic": "Zugriff auf Material",
      "question": "Wer darf auf die gespeicherten Videomaterialien zugreifen?",
      "questionAr": "Who can access the stored video materials?",
      "expected": [
        "Nur autorisiertes Sicherheitspersonal und auf Anforderung die Polizei.",
      ],
      "expectedAr": [
        "Nur autorisiertes Sicherheitspersonal und auf Anforderung die Polizei.",
      ],
      "criteria": [
        "Erkennt die Zugriffsrechte auf Videomaterial.",
      ],
      "criteriaAr": [
        "يدرك droits d'accès aux matériels vidéo.",
      ],
      "ref": "DGUV V3; § 34a Abs. 5 GewO",
      "level": 2
    },
  ],
  r03: [
    {
      "id": "SK-R03-0081",
      "topic": "Wareneingangskontrolle",
      "question": "Darf der Sicherheitsmitarbeiter die Taschen von Mitarbeitern kontrollieren?",
      "questionAr": "Can security personnel check employees' bags?",
      "expected": [
        "Nur bei konkreten Verdacht auf Diebstahl, ansonsten nicht zulässig.",
      ],
      "expectedAr": [
        "فقط bei اشتباه concreto بالسرقة،否则非法.",
      ],
      "criteria": [
        "Erkennt die Grenzen der Kontrolle von Mitarbeitern.",
      ],
      "criteriaAr": [
        "يدرك Grenzen مراقبة الموظفين.",
      ],
      "ref": "§ 34a Abs. 5 GewO; § 241 StGB",
      "level": 2
    },
    {
      "id": "SK-R03-0082",
      "topic": "Bestandsaufnahme",
      "question": "Wer muss bei der Inventur anwesend sein?",
      "questionAr": "Who must be present during the inventory?",
      "expected": [
        "Sicherheitsmitarbeiter, Werkleiter, mindestens zwei Zeugen.",
      ],
      "expectedAr": [
        "مستشفى الأمن، manager du site، témoin au moins deux.",
      ],
      "criteria": [
        "Erkennt die Anforderungen an die Inventurbeteiligung.",
      ],
      "criteriaAr": [
        "يدرك متطلبات participation dans l'inventaire.",
      ],
      "ref": "§ 34a Abs. 5 GewO; HGB",
      "level": 2
    },
    {
      "id": "SK-R03-0083",
      "topic": "Diebstahlprävention",
      "question": "Welche Maßnahmen sind bei wiederholtem Diebstahl einzuleiten?",
      "questionAr": "What measures should be taken in case of repeated theft?",
      "expected": [
        "Erhöhung der Sicherheitskontrolle, Änderung der Verfahren, Meldung an die Polizei.",
      ],
      "expectedAr": [
        "Augmentation du contrôle de sécurité، modification des procédures、 déclaration à la police.",
      ],
      "criteria": [
        "Erkennt die Notwendigkeit bei wiederholtem Diebstahl.",
      ],
      "criteriaAr": [
        "يدرك la nécessité en cas de vol répété.",
      ],
      "ref": "§ 34a Abs. 5 GewO; StGB",
      "level": 3
    },
    {
      "id": "SK-R03-0084",
      "topic": "Kundentaschen",
      "question": "Darf der Kunde seine Taschen beim Verlassen des Geschäfts öffnen?",
      "questionAr": "Must the customer open their bags when leaving the store?",
      "expected": [
        "Der Kunde kann den Zutritt verweigern, muss das Gelände aber verlassen, wenn er die Hausordnung nicht respektiert.",
      ],
      "expectedAr": [
        "يمكن للعميل رفض الدخول، لكنه must quitter le site s'il ne respecte pas la règlementation intérieure.",
      ],
      "criteria": [
        "Erkennt die Rechte des Kunden bei Verlassen des Geschäfts.",
      ],
      "criteriaAr": [
        "يدرك حقوق العميل عند خروج من المتجر.",
      ],
      "ref": "§ 34a Abs. 5 GewO; Hausrecht",
      "level": 2
    },
    {
      "id": "SK-R03-0085",
      "topic": "Gepäckaufbewahrung",
      "question": "Muss der Sicherheitsdienst Gepäck annehmen und verwahren?",
      "questionAr": "Must security accept and store luggage?",
      "expected": [
        "Optional, sofern keine gesetzliche Pflicht besteht, sondern dienstliche Abwicklung.",
      ],
      "expectedAr": [
        "Optionnel، si aucune obligation légale n'existe, mais traitement de service.",
      ],
      "criteria": [
        "Erkennt die freiwillige Natur der Gepäckaufbewahrung.",
      ],
      "criteriaAr": [
        "يدرك الطبيعة الطوعية لتخزين الأمتعة.",
      ],
      "ref": "§ 34a Abs. 5 GewO; allgemeine Grundsätze",
      "level": 2
    },
    {
      "id": "SK-R03-0086",
      "topic": "Preisdurchsetzung",
      "question": "Darf der Sicherheitsmitarbeiter bei Preisstreitigkeiten eingreifen?",
      "questionAr": "Can security intervene in price disputes?",
      "expected": [
        "Nein, Preisstreitigkeiten sind zivilrechtlich zu klären, Sicherheitsdienst vermittelt nur.",
      ],
      "expectedAr": [
        "Non، les litiges de prix relèvent du droit civil、 le service de sécurité ne médie que.",
      ],
      "criteria": [
        "Erkennt die Grenzen des Einschreitens bei Preisstreitigkeiten.",
      ],
      "criteriaAr": [
        "يدرك Grenzen التدخل dans les litiges de prix.",
      ],
      "ref": "§ 34a Abs. 5 GewO; Zivilrecht",
      "level": 2
    },
    {
      "id": "SK-R03-0087",
      "topic": "Lieferantenkontrolle",
      "question": "Darf der Sicherheitsdienst Lieferanten am Zugang kontrollieren?",
      "questionAr": "Can security check suppliers at the entrance?",
      "expected": [
        "Nur bei begründetem Verdacht auf Schwarzarbeit oder Gesetzesverstoß.",
      ],
      "expectedAr": [
        "Uniquement en cas de soupçon raisonnable de travail au noir ou de violation de loi.",
      ],
      "criteria": [
        "Erkennt die Grenzen der Kontrolle von Lieferanten.",
      ],
      "criteriaAr": [
        "يدرك Grenzencontrôle des fournisseurs.",
      ],
      "ref": "§ 34a Abs. 5 GewO; GewO-Sanktionsrecht",
      "level": 3
    },
  ],
  r04: [
    {
      "id": "SK-R04-0121",
      "situation": "Bei der Kontrolle der PSA zeigt sich, dass die Schutzhelm-Pflicht nicht eingehalten wird. Der Arbeitgeber soll nachbessern.",
      "situationAr": "Pendant le contrôle EPI、发现安全帽不强制佩戴。Le employer doit remedier.",
      "question": "Ist die Pflicht zur Helmtragung gesetzlich geregelt und welche Sanktionen drohen?",
      "questionAr": "Is the obligation to wear a helmet legally regulated and what penalties apply?",
      "expected": [
        "Pflicht zur Tragung eines Helms gemäß DGUV V3 und Betriebssicherheitsgesetz.",
        "Bei Nichtbefolgung drohen Abmahnungen und bei Wiederholungsfällen arbeitsrechtliche Konsequenzen.",
        "Der Arbeitgeber muss die Bereitstellung von Helmen sicherstellen und die Einhaltung überwachen.",
        "Bei wiederholtem Verstoß ist die zuständige Behörde zu informieren.",
      ],
      "expectedAr": [
        "La fourniture de casques selon DGUV V3 et le loi sur la sécurité du travail est obligatoire.",
        "en cas de non-respect، avertissements und en Wiederholungsfall consequences disciplinaires.",
        "يجب على employer提供 helmets and ensure le respect.",
        "في caso de wiederholter violation، informer la الجهة المختصة.",
      ],
      "expected": [
        "Pflicht zur Tragung eines Helms gemäß DGUV V3 und Betriebssicherheitsgesetz.",
        "Bei Nichtbefolgung drohen Abmahnungen und bei Wiederholungsfällen arbeitsrechtliche Konsequenzen.",
        "Der Arbeitgeber muss die Bereitstellung von Helmen sicherstellen und die Einhaltung überwachen.",
        "Bei wiederholtem Verstoß ist die zuständige Behörde zu informieren.",
      ],
      "expectedAr": [
        "لا يجوز forgetting porter un casque، الم obligatoire selon DGUV V3 et loi sur la sécurité du travail.",
        "en cas de non-respect، avertissements und en Wiederholungsfall consequences disciplinaires.",
        "يجب على employer提供 helmets and ensure le respect.",
        "في caso de wiederholter violation، informer la جهة المختصة.",
      ],
      "criteria": [
        "Erkennt die gesetzliche Verpflichtung zur PSA-Bereitstellung.",
        "Nennt die Konsequenzen bei Nichtbefolgung.",
      ],
      "criteriaAr": [
        "يدرك وجوب توفير gilets de protection.",
        "y memor sanctions en cas de non-fourniture.",
      ],
      "ref": "DGUV V3; Betriebssicherheitsgesetz",
      "level": 2
    },
    {
      "id": "SK-R04-0122",
      "topic": "Sturzsicherung",
      "question": "Wann ist eine Fallschutzanlage erforderlich?",
      "questionAr": "When is a fall protection system required?",
      "expected": [
        "Arbeitsplatzhöhe über 2 Metern، gemäß DGUV V3 und Arbeitssschutzgesetz.",
      ],
      "expectedAr": [
        "Lieu de travail_height超过 2 mètres、 selon la DGUV V3 et le loi sur la protection du travail.",
      ],
      "criteria": [
        "Erkennt die Anforderungen an Fallschutzanlagen.",
      ],
      "criteriaAr": [
        "يدرك متطلبات systèmes de protection contre les chutes.",
      ],
      "ref": "DGUV V3; Arbeitsschutzgesetz",
      "level": 3
    },
    {
      "id": "SK-R04-0123",
      "topic": "Elektrische Sicherheit",
      "question": "Darf der Sicherheitsmitarbeiter elektrische Anlagen prüfen?",
      "questionAr": "Can security inspect electrical systems?",
      "expected": [
        "Nur wenn speziell beauftragt und gemäß Befugnis nach § 34a GewO.",
      ],
      "expectedAr": [
        "Uniquement si beauftragt spécifiquement et selon Befugnis nach § 34a GewO.",
      ],
      "criteria": [
        "Erkennt die Befugnisse für elektrische Prüfungen.",
      ],
      "criteriaAr": [
        "يدرك Befugnisse pour les inspections électriques.",
      ],
      "ref": "§ 34a GewO; Elektrizitätsrecht",
      "level": 2
    },
    {
      "id": "SK-R04-0124",
      "topic": "Chemische Mittel",
      "question": "Darf der Sicherheitsmitarbeiter die Lagerung chemischer Mittel kontrollieren?",
      "questionAr": "Can security check storage of chemical materials?",
      "expected": [
        "Ja, bei Gefahrstoffen gemäß Gefahrstoffverordnung und interne Richtlinien.",
      ],
      "expectedAr": [
        "Oui، pour les substances dangereuses conformément à la réglementation sur les produits chimiques et les directives internes.",
      ],
      "criteria": [
        "Erkennt die Pflicht zur Kontrolle von Chemikalien.",
      ],
      "criteriaAr": [
        "يدرك واجب Kontrolle de produits chimiques.",
      ],
      "ref": "DGUV V3; Gefahrstoffverordnung",
      "level": 2
    },
    {
      "id": "SK-R04-0125",
      "topic": "Lärmschutz",
      "question": "Wann ist Gehörschutz vorgeschrieben?",
      "questionAr": "When is hearing protection required?",
      "expected": [
        "Bei Lärmbelästigung über 80 dB(A), gemäß DGUV V3 und Arbeitsschutzgesetz.",
      ],
      "expectedAr": [
        "Lors de bruitissement supérieur à 80 dB(A)، selon la DGUV V3 et le loi sur la protection du travail.",
      ],
      "criteria": [
        "Erkennt die Lärmschutzvorschriften.",
      ],
      "criteriaAr": [
        "يدرك regulations de protection auditive.",
      ],
      "ref": "DGUV V3; Arbeitsschutzgesetz",
      "level": 3
    },
    {
      "id": "SK-R04-0126",
      "topic": "Sicherheitszeichen",
      "question": "Sind Sicherheitszeichen am Arbeitsplatz verbindlich?",
      "questionAr": "Are safety signs at the workplace binding?",
      "expected": [
        "Ja, gemäß Betriebssicherheitsgesetz und Arbeitsgesetz müssen eingehalten werden.",
      ],
      "expectedAr": [
        "Oui、 selon le loi sur la sécurité du travail et Betriebssicherheitsgesetz doivent être respectés.",
      ],
      "criteria": [
        "Erkennt die Verbindlichkeit von Sicherheitszeichen.",
      ],
      "criteriaAr": [
        "يدرك binding性质 des Sicherheitszeichen.",
      ],
      "ref": "DGUV V3; Betriebssicherheitsgesetz",
      "level": 2
    },
  ],
  r05: [
    {
      "id": "SK-R05-0081",
      "topic": "Datenschutz bei Razzia",
      "question": "Dürfen Personalien während einer Razzia festgestellt werden?",
      "questionAr": "Can personal data be determined during a raid?",
      "expected": [
        "Nein, Personalienfeststellung obliegt ausschließlich der Polizei.",
      ],
      "expectedAr": [
        "لا، تحديد البيانات الشخصية belongs esclusively alla polizia.",
      ],
      "criteria": [
        "Erkennt das Fehlen hoheitlicher Befugnisse.",
      ],
      "criteriaAr": [
        "يدرك انعدام الصلاحيات السلطوية.",
      ],
      "ref": "Art. 6 StPO; Art. 103 GG",
      "level": 3
    },
    {
      "id": "SK-R05-0082",
      "topic": "Kamerainspeicherung",
      "question": "Wie lange dürfen Aufzeichnungen von Überwachungskameras gespeichert werden?",
      "questionAr": "How long can surveillance camera recordings be stored?",
      "expected": [
        "Maximal 1 Monat, dann muss gelöscht werden, es sei denn, es liegt ein Ermittlungsgrund vor.",
      ],
      "expectedAr": [
        "Au maximum 1 mois، puis suppression unless il y a un motif d'enquête.",
      ],
      "criteria": [
        "Erkennt die Fristen für die Speicherung von Kameradaten.",
      ],
      "criteriaAr": [
        "يدرك مدد الحفظ pour les données des caméras.",
      ],
      "ref": "Art. 6 DSGVO; § 95 StPO",
      "level": 2
    },
    {
      "id": "SK-R05-0083",
      "topic": "Videoübermittlung an Polizei",
      "question": "Dürfen Videoaufzeichnungen an die Polizei übermittelt werden?",
      "questionAr": "Can video recordings be transmitted to the police?",
      "expected": [
        "Nur mit Rechtsgrundlage gemäß § 95 StPO oder richterlicher Anordnung.",
      ],
      "expectedAr": [
        "Uniquement avec基础 juridique selon § 95 StPO oder ordonnance judiciaire.",
      ],
      "criteria": [
        "Erkennt die Rechtsgrundlagen für die Übermittlung an die Polizei.",
      ],
      "criteriaAr": [
        "يدرك الأساس القانوني pour le transfert à la police.",
      ],
      "ref": "Art. 6 DSGVO; § 95 StPO",
      "level": 3
    },
    {
      "id": "SK-R05-0084",
      "topic": "Löschungsanspruch",
      "question": "Unter welchen Bedingungen können Betroffene Löschung ihrer Daten verlangen?",
      "questionAr": "Under what conditions can data subjects request deletion?",
      "expected": [
        "Zweck erledigt، keine Aufbewahrungspflicht、 keine überwachenden Gegeninteressen.",
      ],
      "expectedAr": [
        "Fin du但愿、 aucune obligation de conservation、 aucun intérêt supérieur.",
      ],
      "criteria": [
        "Erkennt die Bedingungen für Löschungsanträge.",
      ],
      "criteriaAr": [
        "يدرك شروط طلبات الحذف.",
      ],
      "ref": "Art. 15, Art. 17 DSGVO",
      "level": 2
    },
    {
      "id": "SK-R05-0085",
      "topic": "Razzia und Durchsuchung",
      "question": "Welche Befugnisse hat der Sicherheitsdienst bei einer Razzia?",
      "questionAr": "What powers does security have during a raid?",
      "expected": [
        "Keine hoheitlichen Befugnisse؛ nur Unterstützung der Polizei und Dokumentation.",
      ],
      "expectedAr": [
        "Aucun pouvoirスィlentiel; seulement soutien de la police und documentation.",
      ],
      "criteria": [
        "Erkennt die Grenzen des Sicherheitsdiensts bei Razzien.",
      ],
      "criteriaAr": [
        "يدرك Grenzen du service de sécurité lors des raids.",
      ],
      "ref": "Art. 6 StPO; Art. 103 GG",
      "level": 3
    },
    {
      "id": "SK-R05-0086",
      "topic": "Zugang zu Daten",
      "question": "Wer hat Anspruch auf Einsicht in die gespeicherten Daten?",
      "questionAr": "Who is entitled to access stored data?",
      "expected": [
        "Der Betroffene gemäß DSGVO、 gesetzlich Berechtigte、 gerichtliche Anordnung.",
      ],
      "expectedAr": [
        "Le concerné selon la DSGVO、 personnes légalement autorisées、 ordonnance judiciaire.",
      ],
      "criteria": [
        "Erkennt die Rechte auf Einsicht in Daten.",
      ],
      "criteriaAr": [
        "يدرك حقوق الوصول إلى البيانات.",
      ],
      "ref": "Art. 15 DSGVO; BDSG",
      "level": 2
    },
    {
      "id": "SK-R05-0087",
      "topic": "Sicherheitsunterweisung Dokumentation",
      "question": "Wie lange müssen Unterweisungsunterlagen aufbewahrt werden?",
      "questionAr": "How long must training records be kept?",
      "expected": [
        " gemäß den internen Vorschriften und DGUV V3, mindestens 2 Jahre.",
      ],
      "expectedAr": [
        " selon les internes réglementations und DGUV V3、 minimum 2 ans.",
      ],
      "criteria": [
        "Erkennt die Aufbewahrungsfristen für Unterweisungsunterlagen.",
      ],
      "criteriaAr": [
        "يدرك مدد الحفظ pour les documents de formation.",
      ],
      "ref": "DGUV V1; interne Vorschriften",
      "level": 2
    },
    {
      "id": "SK-R05-0088",
      "topic": " interne Prüfung",
      "question": "Wie oft muss die interne Prüfung der Sicherheitsvorschriften erfolgen?",
      "questionAr": "How often must the internal review of security regulations take place?",
      "expected": [
        " gemäß DGUV V3 regelmäßig, mindestens alle 12 Monate.",
      ],
      "expectedAr": [
        " selon la DGUV V3 régulièrement、 minimum tous les 12 mois.",
      ],
      "criteria": [
        "Erkennt die Fristen für interne Prüfungen.",
      ],
      "criteriaAr": [
        "يدرك فترات الفحص الداخلي.",
      ],
      "ref": "DGUV V3; § 34a Abs. 5 GewO",
      "level": 2
    },
  ],
  r06: [
    {
      "id": "SK-R06-0051",
      "topic": "Sturzrettung",
      "question": "Welche Ausrüstung ist bei Arbeiten in Höhe für die Rettung nötig?",
      "questionAr": "What equipment is needed for rescue at height work?",
      "expected": [
        "Tragegerüst、 Auffangvorrichtung、 Helm mit Kinnriemen.",
      ],
      "expectedAr": [
        "Gerüst de evacuation、 dispositif de捕捉、 Casque avec jugulaire.",
      ],
      "criteria": [
        "Erkennt die notwendige Rettungsausrüstung.",
      ],
      "criteriaAr": [
        "يدرك معدات الإنقاذ اللازمة.",
      ],
      "ref": "DGUV V3; Arbeitsschutzgesetz",
      "level": 2
    },
    {
      "id": "SK-R06-0052",
      "topic": "Gerüstprüfung",
      "question": "Wer ist berechtigt, Gerüste zu prüfen?",
      "questionAr": "Who is authorized to inspect scaffolds?",
      "expected": [
        "Qualifiziertes Prüfpersonal gemäß DGUV V3 und fachliche Ausbildung.",
      ],
      "expectedAr": [
        "Qualifiziertes Prüfpersonal gemäß DGUV V3 und fachliche Ausbildung.",
      ],
      "criteria": [
        "Erkennt die Berechtigten für Gerüstprüfungen.",
      ],
      "criteriaAr": [
        "يدرك المعتمدون لفحص Gerüste.",
      ],
      "ref": "DGUV V3; BGV D31",
      "level": 2
    },
    {
      "id": "SK-R06-0053",
      "topic": "Sturzopferrettung",
      "question": "Was ist bei der Bergung eines Sturzesopfers zu beachten?",
      "questionAr": "What should be noted when rescuing a fall victim?",
      "expected": [
        "Atemweg sichern، Pulse prüfen、 Schonung des Nackens.",
      ],
      "expectedAr": [
        "Maintenir la voie respiratoire、 vérifier le pouls、 protection du cou.",
      ],
      "criteria": [
        "Erkennt die richtigen Bergungsmaßnahmen.",
      ],
      "criteriaAr": [
        "يدرك إجراءات الإنقاذ الصحيحة.",
      ],
      "ref": "DGUV V1; BGV D31",
      "level": 3
    },
    {
      "id": "SK-R06-0054",
      "topic": "Leiterarbeit",
      "question": "Welche Sicherungsmaßnahmen sind bei Leiterarbeiten zwingend?",
      "questionAr": "What securing measures are mandatory for ladder work?",
      "expected": [
        "Absturzsicherung、 Werkzeuggurt، Beobachterpflicht.",
      ],
      "expectedAr": [
        "Protection contre la chute、 ceinture à outils、 obligation d'observateur.",
      ],
      "criteria": [
        "Erkennt die notwendigen Sicherungsmaßnahmen.",
      ],
      "criteriaAr": [
        "يدرك خطوات Sicherung اللازمة.",
      ],
      "ref": "DGUV V3; Arbeitsschutzgesetz",
      "level": 2
    },
    {
      "id": "SK-R06-0055",
      "topic": "Tageslichtarbeit",
      "question": "Müssen bei Tageslicht Arbeitsplätze zusätzliche Sicherungen haben?",
      "questionAr": "Must workplaces have additional safeguards in daylight?",
      "expected": [
        "Je nach Risikobewertung، zusätzliche Sicherungen können erforderlich sein.",
      ],
      "expectedAr": [
        "Según evaluación de riesgos، additional Sicherungen pueden ser necesarias.",
      ],
      "criteria": [
        "Erkennt die abgestufte Notwendigkeit von Sicherungen.",
      ],
      "criteriaAr": [
        "يدرك necessidade escalonada de Sicherungen.",
      ],
      "ref": "DGUV V3; Arbeitsschutzgesetz",
      "level": 2
    },
    {
      "id": "SK-R06-0056",
      "topic": "Unfallberichtigung",
      "question": "Wie ist bei Arbeitsunfällen gemäß DGUV V1 vorzugehen?",
      "questionAr": "How to proceed according to DGUV V1 in case of work accidents?",
      "expected": [
        "Unfall sofort melden、 Erste Hilfe leisten、 Unfallbericht erstatten.",
      ],
      "expectedAr": [
        "Accident immédiatement signaler、 premiers secours、 rapport d'accident.",
      ],
      "criteria": [
        "Erkennt die Vorgehensweise bei Unfällen gemäß DGUV V1.",
      ],
      "criteriaAr": [
        "يدرك إجراء事故 according à la DGUV V1.",
      ],
      "ref": "DGUV V1; Sozialgesetzbuch",
      "level": 3
    },
    {
      "id": "SK-R06-0057",
      "topic": "Morgendliche Kontrolle",
      "question": "Welche Punkte sind bei der morgendlichen Kontrolle des Arbeitsplatzes zu prüfen?",
      "questionAr": "What points must be checked during the morning workplace inspection?",
      "expected": [
        "Beschädigte Equipment、 freie Gänge、 Funktionsfähigkeit von Sicherheitsanlagen.",
      ],
      "expectedAr": [
        "Equipment endommagé、 couloirs libres、 fonctionnement des installations de sécurité.",
      ],
      "criteria": [
        "Erkennt die Punkte der morgendlichen Inspektion.",
      ],
      "criteriaAr": [
        "يدرك نقاط التفتيش الصباحية.",
      ],
      "ref": "DGUV V1; Arbeitsschutzgesetz",
      "level": 2
    },
    {
      "id": "SK-R06-0058",
      "topic": "Persönliche Schutzausrüstung",
      "question": "Wer hat die Pflicht zur Bereitstellung von PSA?",
      "questionAr": "Who has the obligation to provide personal protective equipment?",
      "expected": [
        "Der Arbeitgeber gemäß DGUV V3 und Arbeitsschutzgesetz.",
      ],
      "expectedAr": [
        "L'employeur selon la DGUV V3 et le loi sur la protection du travail.",
      ],
      "criteria": [
        "Erkennt die Pflicht des Arbeitgebers.",
      ],
      "criteriaAr": [
        "يدرك Pflichten de l'employeur.",
      ],
      "ref": "DGUV V3; Arbeitsschutzgesetz",
      "level": 2
    },
    {
      "id": "SK-R06-0059",
      "topic": "Unfalluntersuchung",
      "question": "Welche Schritte unternimmt der Arbeitgeber nach einem Arbeitsunfall?",
      "questionAr": "What steps does the employer take after a work accident?",
      "expected": [
        "Unfall untersuchen、 Maßnahmen zur Vermeidung von Wiederholung ergreifen、 melden.",
      ],
      "expectedAr": [
        "Enquêter sur l'accident、 mesures pour éviter la récidive、 déclarer.",
      ],
      "criteria": [
        "Erkennt die Untersuchungspflicht nach Unfällen.",
      ],
      "criteriaAr": [
        "يدرك واجب التحقيق nach les accidents.",
      ],
      "ref": "DGUV V1; Sozialgesetzbuch",
      "level": 3
    },
  ],
  r07: [
    {
      "id": "SK-R07-0041",
      "topic": "Vertrauliche Dokumente",
      "question": "Dürfen vertrauliche Dokumente auf sichtbaren Schreibtischen liegen gelassen werden?",
      "questionAr": "Can confidential documents be left on visible desks?",
      "expected": [
        "Nein, dies verletzt Art. 5 DSGVO (Datenminimierung und -sicherheit).",
      ],
      "expectedAr": [
        "Non、 cela viole l'article 5 DSGVO (minimisation et sécurité des données).",
      ],
      "criteria": [
        "Erkennt die Verletzung des Grundsatzes der Datenminimierung.",
      ],
      "criteriaAr": [
        "يدرك violation du principe de minimisation et de sécurité des données.",
      ],
      "ref": "Art. 5 DSGVO; § 88 BDSG",
      "level": 2
    },
    {
      "id": "SK-R07-0042",
      "topic": "Private E-Mail Nutzung",
      "question": "Darf der Mitarbeiter Firmendaten an private E-Mail-Adressen senden?",
      "questionAr": "Can employees send company data to private email addresses?",
      "expected": [
        "Nein, dies ist ein Verstoß gegen Art. 5 und Art. 32 DSGVO.",
      ],
      "expectedAr": [
        "Non، cela constitue une violation des articles 5 et 32 DSGVO.",
      ],
      "criteria": [
        "Erkennt die datenschutzrechtlichen Verstöße.",
      ],
      "criteriaAr": [
        "يدرك violations de la DSGVO lors de l'export de données vers e-mail privé.",
      ],
      "ref": "Art. 5, Art. 32 DSGVO; § 203 StGB",
      "level": 3
    },
    {
      "id": "SK-R07-0043",
      "topic": "Rechenzentrum Zugang",
      "question": "Dürfen Zugänge mit einfachen Passwörtern gesichert sein?",
      "questionAr": "Can accesses be secured with simple passwords?",
      "expected": [
        "Nein, Passwörter müssen komplex sein gemäß DGUV V3 und BSI-Standards.",
      ],
      "expectedAr": [
        "Non、 les mots de passe doivent être complexes selon la DGUV V3 et les standards BSI.",
      ],
      "criteria": [
        "Erkennt die Sicherheitslücken bei einfachen Passwörtern.",
      ],
      "criteriaAr": [
        "يدرك الثغرات الأمنية avec des mots de passe simples.",
      ],
      "ref": "DGUV V3; BSI-Standards",
      "level": 2
    },
    {
      "id": "SK-R07-0044",
      "topic": "Datensicherung",
      "question": "Wie oft müssen Datensicherungen durchgeführt werden?",
      "questionAr": "How often must data backups be performed?",
      "expected": [
        "Täglich gemäß den internen Vorschriften und DGUV V3.",
      ],
      "expectedAr": [
        "Quotidiennement selon les internes réglementations und DGUV V3.",
      ],
      "criteria": [
        "Erkennt die Pflicht zur Datensicherung.",
      ],
      "criteriaAr": [
        "يدرك واجب sauvegarde de données.",
      ],
      "ref": "DGUV V3; interne Vorschriften",
      "level": 2
    },
    {
      "id": "SK-R07-0045",
      "topic": "Sensibilisierung",
      "question": "Wie häufig muss die Sensibilisierung für Datenschutz erfolgen?",
      "questionAr": "How frequently must data protection awareness be raised?",
      "expected": [
        "Mindestens vierteljährl、 gemäß Art. 5 DSGVO und interne Richtlinien.",
      ],
      "expectedAr": [
        "Au minimum trimestriel、 selon l'article 5 DSGVO et les directives internes.",
      ],
      "criteria": [
        "Erkennt die Notwendigkeit regelmäßiger Sensibilisierung.",
      ],
      "criteriaAr": [
        "يدرك necessity de sensibilisation régulière.",
      ],
      "ref": "Art. 5 DSGVO; interne Richtlinien",
      "level": 3
    },
    {
      "id": "SK-R07-0046",
      "topic": "Mitarbeiter Schulung",
      "question": "Müssen alle Mitarbeiter regelmäßig Schulungen zum Datenschutz erhalten?",
      "questionAr": "Must all employees receive regular data protection training?",
      "expected": [
        "Ja、 gemäß Art. 5 und Art. 32 DSGVO sowie BWO § 12.",
      ],
      "expectedAr": [
        "Oui、 selon l'article 5 et l'article 32 DSGVO sowie BWO § 12.",
      ],
      "criteria": [
        "Erkennt die Pflicht zur regelmäßigen Schulung.",
      ],
      "criteriaAr": [
        "يدرك واجب التدريب régulier.",
      ],
      "ref": "Art. 5, Art. 32 DSGVO; BWO § 12",
      "level": 2
    },
    {
      "id": "SK-R07-0047",
      "topic": "Datenschutzbeauftragte",
      "question": "Welche Rolle hat die Datenschutzbeauftragte im Unternehmen?",
      "questionAr": "What is the role of the data protection officer in the company?",
      "expected": [
        "Beratung、 Kontrolle、 Ansprechpartner für Betroffene und Aufsichtsbehörde.",
      ],
      "expectedAr": [
        "Conseil、 contrôle、 point de contact pour les concernés und l'autorité de contrôle.",
      ],
      "criteria": [
        "Erkennt die Aufgaben der Datenschutzbeauftragten.",
      ],
      "criteriaAr": [
        "يدرك مهام الشخص المسؤول عن حماية البيانات.",
      ],
      "ref": "Art. 5 DSGVO; § 88 BDSG",
      "level": 3
    },
    {
      "id": "SK-R07-0048",
      "topic": "Aufbewahrungsfristen",
      "question": "Wie lange dürfen personenbezogene Daten gespeichert werden?",
      "questionAr": "How long may personal data be stored?",
      "expected": [
        "Nur so lange, wie es für den Zweck必要 ist، gemäß Art. 5 und Art. 6 DSGVO.",
      ],
      "expectedAr": [
        "Seulement aussi longtemps que nécessaire au但愿、 selon Art. 5 et Art. 6 DSGVO.",
      ],
      "criteria": [
        "Erkennt die Speicherungsbeschränkungen gemäß DSGVO.",
      ],
      "criteriaAr": [
        "يدرك restrictions de conservation selon la DSGVO.",
      ],
      "ref": "Art. 5, Art. 6 DSGVO",
      "level": 2
    },
    {
      "id": "SK-R07-0049",
      "topic": "Einwilligungseinholung",
      "question": "Darf der Mitarbeiter Daten furthergeben mit Einwilligung der Betroffenen?",
      "questionAr": "Can employees furthergeben data with consent of data subjects?",
      "expected": [
        "Ja、 sofern die Einwilligung freiwillig、 informiert und spezifisch ist gemäß Art. 6 DSGVO.",
      ],
      "expectedAr": [
        "Oui、 dans la mesure où le consentement est volontaire、 informé et spécifique selon l'article 6 DSGVO.",
      ],
      "criteria": [
        "Erkennt die Voraussetzungen für gültige Einwilligung.",
      ],
      "criteriaAr": [
        "يدرك شروط الموافقة الصالحة.",
      ],
      "ref": "Art. 6 DSGVO; Art. 7 DSGVO",
      "level": 2
    },
    {
      "id": "SK-R07-0050",
      "topic": "Datenschutzverstoß melden",
      "question": "An wen müssen Datenschutzverstöße gemeldet werden?",
      "questionAr": "To whom must data protection violations be reported?",
      "expected": [
        "Intern an die Datenschutzbeauftragte und bei schweren Fällen an die Aufsichtsbehörde.",
      ],
      "expectedAr": [
        "Interne la personne responsable de la protection des données und en cas de cas graves l'autorité de contrôle.",
      ],
      "criteria": [
        "Erkennt die Meldepflicht bei Datenschutzverstößen.",
      ],
      "criteriaAr": [
        "يدرك واجب الإبلاغ عن violations de la protection des données.",
      ],
      "ref": "Art. 5 DSGVO; § 88 BDSG",
      "level": 2
    },
  ],
  r08: [
    {
      "id": "SK-R08-0031",
      "topic": "Unfalldokumentation",
      "question": "Welche Angaben müssen in ein Unfallbericht gemäß DGUV V7 aufgenommen werden?",
      "questionAr": "What information must be included in an accident report according to DGUV V7?",
      "expected": [
        "Art der Verletzung、 Ort des Unfalls、 Namen der Beteiligten、 Zeugen、 Zeitangabe.",
      ],
      "expectedAr": [
        "Type de blessure、 lieu de l'incident、 noms des participants、 témoins、 indication de temps.",
      ],
      "criteria": [
        "Erkennt die Anforderungen an die Unfalldokumentation.",
      ],
      "criteriaAr": [
        "يدرك requirements de la documentation d'accident.",
      ],
      "ref": "DGUV V7; § 166 SGB VII",
      "level": 2
    },
    {
      "id": "SK-R08-0032",
      "topic": "Meldefrist",
      "question": "Bis wann muss ein Arbeitsunfall gemäß DGUV V7 gemeldet werden?",
      "questionAr": "By when must a work accident according to DGUV V7 be reported?",
      "expected": [
        "Unfall unverzüglich、 spätestens am selben Tag der meldepflichtigen Stelle.",
      ],
      "expectedAr": [
        "Accident immédiatement、 au plus tard le même jour de l'organisme de signalement.",
      ],
      "criteria": [
        "Erkennt die Meldefristen gemäß DGUV V7.",
      ],
      "criteriaAr": [
        "يدرك截止日期 según la DGUV V7.",
      ],
      "ref": "DGUV V7; § 166 SGB VII",
      "level": 2
    },
    {
      "id": "SK-R08-0033",
      "topic": "Berufgenossenschaft",
      "question": "Welche Rolle spielt die Berufsgenossenschaft bei Arbeitsunfällen?",
      "questionAr": "What role does the Berufsgenossenschaft play in work accidents?",
      "expected": [
        "Träger der Unfallversicherung、 Untersuchung、 Festlegung von Präventionsmaßnahmen.",
      ],
      "expectedAr": [
        "Président de l'assurance事故、 investigation、 définition de mesures de prévention.",
      ],
      "criteria": [
        "Erkennt die Rolle der Unfallversicherungsträger.",
      ],
      "criteriaAr": [
        "يدرك Rolle Träger accident insurance.",
      ],
      "ref": "DGUV V7; § 166 SGB VII",
      "level": 3
    },
    {
      "id": "SK-R08-0034",
      "topic": "Berufliche Krankheit",
      "question": "Welche Krankheiten sind als Berufskrankheiten anerkannte?",
      "questionAr": "Which diseases are recognized as occupational diseases?",
      "expected": [
        "Abhängig von der Tätigkeit und Exposition、 gemäß Berufskrankheitenliste.",
      ],
      "expectedAr": [
        "Dépend de l'activité et de l'exposition、 selon liste des maladies professionnelles.",
      ],
      "criteria": [
        "Erkennt die Liste der Berufskrankheiten.",
      ],
      "criteriaAr": [
        "يدرك قائمة الأمراض المهنية.",
      ],
      "ref": "DGUV V7; Berufskrankheitenliste",
      "level": 2
    },
    {
      "id": "SK-R08-0035",
      "topic": "Betriebliches Eingliederungsmanagement",
      "question": "Was ist das Betriebliche Eingliederungsmanagement (BEM)?",
      "questionAr": "What is the operational integration management (BEM)?",
      "expected": [
        "Verfahren zur Wiederintegration von kranken oder verletzten Arbeitnehmern.",
      ],
      "expectedAr": [
        "Procédé de réintégration de salariés malades ou blessés.",
      ],
      "criteria": [
        "Erkennt das BEM-Verfahren.",
      ],
      "criteriaAr": [
        "يدرك إجراء إعادةintegration professionnelle.",
      ],
      "ref": "DGUV V7; SGB IX",
      "level": 3
    },
    {
      "id": "SK-R08-0036",
      "topic": "Meldepflichtige Veranstaltungen",
      "question": "Welche Ereignisse sind meldepflichtig nach DGUV V7?",
      "questionAr": "Which events are reportable according to DGUV V7?",
      "expected": [
        "Arbeitsunfälle、 Berufskrankheiten、 Geschehnisse mit Versicherungsschaden.",
      ],
      "expectedAr": [
        "Accidents du travail、 maladies professionnelles、 événements avec dommage d'assurance.",
      ],
      "criteria": [
        "Erkennt die meldepflichtigen Ereignisse.",
      ],
      "criteriaAr": [
        "يدرك الأحداث القابلة للإبلاغ عنها.",
      ],
      "ref": "DGUV V7; § 166 SGB VII",
      "level": 2
    },
    {
      "id": "SK-R08-0037",
      "topic": "Unfallprävention",
      "question": "Welche Maßnahmen zur Unfallprävention sind im Betrieb verpflichtend?",
      "questionAr": "What preventive measures against accidents are mandatory in the workplace?",
      "expected": [
        "Risikobewertung، Schulungen、 PSA-Bereitstellung、 Sicherheitszeichen.",
      ],
      "expectedAr": [
        "Évaluation des risques、 formations、 fourniture de EPI、 panneaux de sécurité.",
      ],
      "criteria": [
        "Erkennt die Maßnahmen der Unfallprävention.",
      ],
      "criteriaAr": [
        "يدرك Maßnahmen de prévention des accidents.",
      ],
      "ref": "DGUV V7; SGB IX",
      "level": 2
    },
    {
      "id": "SK-R08-0038",
      "topic": "Mitarbeiterpflichten",
      "question": "Welche Pflichten haben Mitarbeiter bei der Unfallvermeidung?",
      "questionAr": "What obligations do employees have regarding accident prevention?",
      "expected": [
        "Mitwirkung an Risikobewertung、 Befolgen von Sicherheitsanweisungen、 Meldung von Mängeln.",
      ],
      "expectedAr": [
        "Participation à l'évaluation des risques、 suivi des instructions de sécurité、 déclaration des défauts.",
      ],
      "criteria": [
        "Erkennt die Pflichten der Mitarbeiter.",
      ],
      "criteriaAr": [
        "يدرك Pflichten des employés.",
      ],
      "ref": "DGUV V7; SGB IX",
      "level": 2
    },
    {
      "id": "SK-R08-0039",
      "topic": "Unterweisungsdokumentation",
      "question": "Wie muss die Dokumentation von Sicherheitsunterweisungen erfolgen?",
      "questionAr": "How must the documentation of safety inductions be carried out?",
      "expected": [
        "Unterweisungsnachweis、 Datum、 Thema、 Unterzeichnende、 Teilnehmerliste.",
      ],
      "expectedAr": [
        "Attestation de formation、 date、 thème、 signataires、 liste des participants.",
      ],
      "criteria": [
        "Erkennt die Dokumentationspflicht bei Unterweisungen.",
      ],
      "criteriaAr": [
        "يدرك واجب التوثيق bei formations.",
      ],
      "ref": "DGUV V1; interne Vorschriften",
      "level": 2
    },
    {
      "id": "SK-R08-0040",
      "topic": "Betriebliches Gesundheitsmanagement",
      "question": "Was umfasst ein Betriebliches Gesundheitsmanagement (BGM)?",
      "questionAr": "What occupational health management (BGM) includes?",
      "expected": [
        "Präventive Maßnahmen، Gesundheitsförderung、 Belastungsmanagement、 Angebote zur Gesundheitsvorsorge.",
      ],
      "expectedAr": [
        "Mesures préventives、 favorisation de la santé、 gestion du stress、 offres de prévention santé.",
      ],
      "criteria": [
        "Erkennt das BGM-Konzept.",
      ],
      "criteriaAr": [
        "يدرك Konzept du BGM.",
      ],
      "ref": "DGUV V7; SGB IX",
      "level": 3
    },
  ],
  r09: [
    {
      "id": "SK-R09-0021",
      "topic": "Hausrecht durchsetzen",
      "question": "Kann der Sicherheitsmitarbeiter Hausordnung durchsetzen bei Verstoß?",
      "questionAr": "Can security enforce house rules in case of violation?",
      "expected": [
        "Ja、 gemäß § 34a Abs. 5 GewO und Hausrecht。 Bei Zuwiderhandlung kann der Zutritt verweigert werden.",
      ],
      "expectedAr": [
        "Oui、 selon § 34a Abs. 5 GewO et le droit de propriété. En cas de manquement، le accès peut être refusé.",
      ],
      "criteria": [
        "Erkennt die Durchsetzungsmöglichkeiten von Hausrecht.",
      ],
      "criteriaAr": [
        "يدرك Möglichkeiten d'exécution du droit de propriété.",
      ],
      "ref": "§ 34a Abs. 5 GewO; Hausrecht",
      "level": 2
    },
    {
      "id": "SK-R09-0022",
      "topic": "Kundenkontrolle",
      "question": "Darf der Kunde die Sicherheitskontrolle ablehnen?",
      "questionAr": "Can the customer reject the security check?",
      "expected": [
        "Eine Kontrolle ohne Einwilligung ist nur im Rahmen des Hausrechts und ohne Zwang möglich。 Der Kunde kann den Zutritt verweigern、 muss das Gelände aber verlassen، wenn er die Hausordnung nicht respektiert.",
      ],
      "expectedAr": [
        "Fichier sans Einwilligung Possible only dans le cadre du Hausrecht et sans contrainte。 Le client peut refuser l'entrée، mais must quitter le site s'il ne respecte pas la règlementation intérieure.",
      ],
      "criteria": [
        "Erkennt die Grenzen der Kundenkontrolle.",
      ],
      "criteriaAr": [
        "يدرك حدود Kontrolle des clients.",
      ],
      "ref": "§ 34a Abs. 5 GewO; Art. 103 GG",
      "level": 2
    },
    {
      "id": "SK-R09-0023",
      "topic": "Veranstaltungssicherheit",
      "question": "W welche Maßnahmen sind bei Veranstaltungen erforderlich?",
      "questionAr": "What measures are required for events?",
      "expected": [
        "Absicherung von Zutrittsbereichen、 Kontrolle von gefährlichen Gegenständen、 Notfallplan.",
      ],
      "expectedAr": [
        "Absorption de zones d'entrée、 contrôle d'objets dangereux、 plan de urgence.",
      ],
      "criteria": [
        "Erkennt die Veranstaltungsicherheitsmaßnahmen.",
      ],
      "criteriaAr": [
        "يدرك إجراءات Sicherheit الفعاليات.",
      ],
      "ref": "§ 34a Abs. 5 GewO; Versammlungsrecht",
      "level": 3
    },
    {
      "id": "SK-R09-0024",
      "topic": "Deeskalationstechniken",
      "question": "Welche Deeskalationstechniken sind bei aggressiven Teilnehmern anzuwenden?",
      "questionAr": "Which de-escalation techniques should be applied with aggressive participants?",
      "expected": [
        "Höflich bitten、 Rückzugsoptionen bieten、 bei unmittelbare Gefahr Polizeinachfrage.",
      ],
      "expectedAr": [
        "Demander poliment de se calmer، offrir des options de repliegement، en cas de danger immédiat、 appeler la police.",
      ],
      "criteria": [
        "Erkennt geeignete Deeskalationstechniken.",
      ],
      "criteriaAr": [
        "يدرك techniques de désescalade appropriées.",
      ],
      "ref": "§ 34a Abs. 5 GewO; Konfliktmanagement",
      "level": 2
    },
    {
      "id": "SK-R09-0025",
      "topic": "Versammlungsrecht",
      "question": "Welche Rechte haben Teilnehmer bei öffentlichen Versammlungen?",
      "questionAr": "What rights do participants have at public assemblies?",
      "expected": [
        "Versammlungsfreiheit gemäß Art. 8 GG、 polizeiliche Genehmigung、 keine Gefährdung anderer.",
      ],
      "expectedAr": [
        "Freiheit der Versammlung gemäß Art. 8 GG、 polizeiliche Genehmigung، keine Gefährdung anderer.",
      ],
      "criteria": [
        "Erkennt die Rechte bei öffentlichen Versammlungen.",
      ],
      "criteriaAr": [
        "يدرك حقوق التجمعات العامة.",
      ],
      "ref": "§ 34a Abs. 5 GewO; Art. 8 GG",
      "level": 3
    },
    {
      "id": "SK-R09-0026",
      "topic": "Privates Filmen",
      "question": "Darf der Sicherheitsmitarbeiter Gäste filmen?",
      "questionAr": "Can security personnel film guests?",
      "expected": [
        "Nur mit Einwilligung der Betroffenen或 gemäß Art. 6 DSGVO。 Private Aufnahme ist verboten.",
      ],
      "expectedAr": [
        "Uniquement avec consentement des concernés ou selon l'article 6 DSGVO。 Aufnahme privée est interdite.",
      ],
      "criteria": [
        "Erkennt die Rechtslage bei der Aufzeichnung von Personen.",
      ],
      "criteriaAr": [
        "يدرك situation juridique de l'enregistrement de personnes.",
      ],
      "ref": "Art. 6 DSGVO; Art. 103 GG",
      "level": 2
    },
    {
      "id": "SK-R09-0027",
      "topic": "Ordnungwidrigkeiten",
      "question": "Welche Ordnungswidrigkeiten können bei Verstoß gegen Hausordnung drohen?",
      "questionAr": "What administrative offences can result from violation of house rules?",
      "expected": [
        "Geldbußen gemäß § 34a Abs. 5a GewO、 Ausschluss vom Objekt.",
      ],
      "expectedAr": [
        "Geldbußen gemäß § 34a Abs. 5a GewO、 Ausschluss vom Objekt.",
      ],
      "criteria": [
        "Erkennt die Folgen von Hausrechtsverstößen.",
      ],
      "criteriaAr": [
        "يدرك Folgen violations du droit de propriété.",
      ],
      "ref": "§ 34a Abs. 5a GewO",
      "level": 2
    },
    {
      "id": "SK-R09-0028",
      "topic": "Betretungsverbot",
      "question": "Kann einem Besucher ein Betretungsverbot erteilt werden?",
      "questionAr": "Can a visitor be banned from the premises?",
      "expected": [
        "Ja、 bei wiederholtem Verstoß gegen Hausordnung oder gefährdendes Verhalten。 schriftlich mit Begründung.",
      ],
      "expectedAr": [
        "Oui、 en cas de violation répétée du règlement intérieur ou comportement dangereux. par écrit avec justification.",
      ],
      "criteria": [
        "Erkennt die Möglichkeiten von Betretungsverboten.",
      ],
      "criteriaAr": [
        "يدرك Möglichkeiten d'interdiction d'accès.",
      ],
      "ref": "§ 34a Abs. 5 GewO; Hausrecht",
      "level": 2
    },
    {
      "id": "SK-R09-0029",
      "topic": "Eskalation vermeiden",
      "question": "Wie ist bei eskalierenden Situationen vorzugehen?",
      "questionAr": "How to proceed in escalating situations?",
      "expected": [
        "Sofortige Ruhepolite、 Rückzugsoptionen bieten、 bei anhaltender Eskalation polizeiliche Unterstützung anfordern.",
      ],
      "expectedAr": [
        "Immédiatement poliment de calmer、 offrir des options de repliegement、 en cas d'escalade persistante、 demander une assistance policière.",
      ],
      "criteria": [
        "Erkennt die Vorgehensweise bei eskalierenden Situationen.",
      ],
      "criteriaAr": [
        "يدرك Vorgehensweise bei situations escaladantes.",
      ],
      "ref": "§ 34a Abs. 5 GewO; Konfliktmanagement",
      "level": 2
    },
    {
      "id": "SK-R09-0030",
      "topic": "Versammlungsgenehmigung",
      "question": "Wer benötigt eine Versammlungsgenehmigung und wann?",
      "questionAr": "Who needs an assembly permit and when?",
      "expected": [
        "Veranstalter von öffentlichen Versammlungen、 bei erwarteter Beteiligung von mehr als 100 Personen。 gemäß Versammlungsrecht.",
      ],
      "expectedAr": [
        "Organisateurs de rassemblements publics、 en cas de participation attendue de plus de 100 personnes。 selon le droit de rassemblement.",
      ],
      "criteria": [
        "Erkennt die Anforderungen an Versammlungsgenehmigungen.",
      ],
      "criteriaAr": [
        "يدرك requirements pour les autorisations de rassemblement.",
      ],
      "ref": "§ 34a Abs. 5 GewO; Versammlungsrecht",
      "level": 3
    },
  ],
  r10: [
    {
      "id": "SK-R10-0021",
      "topic": "UVV Prüfung Hebebühne",
      "question": "Wann ist die nächste UVV-Prüfung der Hebebühne fällig?",
      "questionAr": "When is the next UVV inspection of the lifting platform due?",
      "expected": [
        " gemäß den vorgeschriebenen Intervallen、 spätestens nach 12 Monaten、 bei intensiverer Nutzung kürzer.",
      ],
      "expectedAr": [
        " selon les intervalles prescrits、 au plus tard après 12 mois、 en cas d'utilisation intensive plus court.",
      ],
      "criteria": [
        "Erkennt die Fristen für UVV-Prüfungen.",
      ],
      "criteriaAr": [
        "يدرك مدد فحوصات UVV.",
      ],
      "ref": "DGUV V3; § 34a Abs. 5 GewO",
      "level": 2
    },
    {
      "id": "SK-R10-0022",
      "topic": "Arbeitsbühne Sicherheit",
      "question": "Welche Sicherheitsmaßnahmen sind bei der Arbeit mit Arbeitsbühnen zu beachten?",
      "questionAr": "What safety measures must be observed when working with work platforms?",
      "expected": [
        "Sicherung gegen Kippen、 Fallschutz、 nur befugtes Personal、 regelmäßige Prüfung.",
      ],
      "expectedAr": [
        "Protection contre le basculement、 protection contre les chutes、 seulement du personnel autorisé、 contrôle régulier.",
      ],
      "criteria": [
        "Erkennt die Sicherheitsmaßnahmen bei Arbeitsbühnen.",
      ],
      "criteriaAr": [
        "يدرك Maßnahmen de sécurité pour les plates-formes de travail.",
      ],
      "ref": "DGUV V3; BGV D29",
      "level": 2
    },
    {
      "id": "SK-R10-0023",
      "topic": "Lastengrenze",
      "question": "Dürfen die Lastenobergrenze von Hebebühnen überschritten werden?",
      "questionAr": "Can the load limit of lifting platforms be exceeded?",
      "expected": [
        "Nein、 überschreitung ist verboten und führt zu sofortiger Stilllegung der Anlage.",
      ],
      "expectedAr": [
        "Non、 dépassement interdit et entraîner arrêt immédiat de l'installation.",
      ],
      "criteria": [
        "Erkennt die Lastenobergrenzen und ihre Bedeutung.",
      ],
      "criteriaAr": [
        "يدرك حدود حمولة and son importance.",
      ],
      "ref": "DGUV V3; BGV D29",
      "level": 3
    },
    {
      "id": "SK-R10-0024",
      "topic": "Hebebühnen-Zertifizierung",
      "question": "Wer darf die Zertifizierung von Hebebühnen durchführen?",
      "questionAr": "Who may perform the certification of lifting platforms?",
      "expected": [
        "Qualifiziertes Prüfpersonen gemäß DGUV V3 und fachliche Ausbildung.",
      ],
      "expectedAr": [
        "Qualifiziertes Prüfpersonen gemäß DGUV V3 und fachliche Ausbildung.",
      ],
      "criteria": [
        "Erkennt die Berechtigten für Zertifizierungen.",
      ],
      "criteriaAr": [
        "يدرك المعتمدون für الشهادات.",
      ],
      "ref": "DGUV V3; BGV D29",
      "level": 2
    },
    {
      "id": "SK-R10-0025",
      "topic": "Arbeitsplatzsicherung",
      "question": "Wie ist die Arbeitsplatzsicherung bei Hebebühnen sicherzustellen?",
      "questionAr": "How is workplace safety with lifting platforms ensured?",
      "expected": [
        "Sicherung der Arbeitsbühne、 Verwendung von Fallschutzausrüstung、 Überwachung durch Fachpersonal.",
      ],
      "expectedAr": [
        "Sécurisation de la plate-forme de travail、 utilisation d'équipement de protection contre les chutes、 surveillance par du personnel qualifié.",
      ],
      "criteria": [
        "Erkennt die Sicherungsmaßnahmen.",
      ],
      "criteriaAr": [
        "يدرك خطوات Sicherung.",
      ],
      "ref": "DGUV V3; BGV D29",
      "level": 2
    },
    {
      "id": "SK-R10-0026",
      "topic": "Schulung Hebebühnenbedienung",
      "question": "Müssen Bediener von Hebebühnen speziell geschult werden?",
      "questionAr": "Do lifting platform operators need specific training?",
      "expected": [
        "Ja、 gemäß DGUV V3 und Prüfungspflicht。Nur geschulte Personen dürfen die Bedienung übernehmen.",
      ],
      "expectedAr": [
        "Oui、 selon la DGUV V3 und واجب Prüfung。 Uniquement les personnes formées peuvent prendre le contrôle.",
      ],
      "criteria": [
        "Erkennt die Schulungspflicht für Bedienung.",
      ],
      "criteriaAr": [
        "يدرك واجب التدريب pour la conduite.",
      ],
      "ref": "DGUV V3; BGV D29",
      "level": 3
    },
    {
      "id": "SK-R10-0027",
      "topic": "Wetterbedingungen",
      "question": "Dürfen Hebebühnen bei widrigen Wetterbedingungen eingesetzt werden?",
      "questionAr": "Can lifting platforms be used in adverse weather conditions?",
      "expected": [
        "Nein、 bei Starkregen、 Sturm oder Glätte ist die Nutzung untersagt.",
      ],
      "expectedAr": [
        "Non、 en cas de pluie forte、 vent ou gel، l'utilisation est interdite.",
      ],
      "criteria": [
        "Erkennt die Wetterbeschränkungen für Hebebühnen.",
      ],
      "criteriaAr": [
        "يدرك restrictions météo pour les plates-formes élévatrices.",
      ],
      "ref": "DGUV V3; BGV D29",
      "level": 2
    },
    {
      "id": "SK-R10-0028",
      "topic": "Notabschaltung",
      "question": "Wie ist die Notabschaltung von Hebebühnen durchzuführen?",
      "questionAr": "How is the emergency stop of lifting platforms carried out?",
      "expected": [
        "Durch Druck auf Not-Aus-Taste、 Ausschaltung der Hydraulik、 Sicherstellung dass die Plattform abfährt.",
      ],
      "expectedAr": [
        "En appuyant sur le bouton d'arrêt d'urgence، Ausschaltung de l'hydraulique、确保平台降下.",
      ],
      "criteria": [
        "Erkennt die Notabschaltverfahren.",
      ],
      "criteriaAr": [
        "يدرك إجراءات الإيقاف الطارئ.",
      ],
      "ref": "DGUV V3; BGV D29",
      "level": 3
    },
    {
      "id": "SK-R10-0029",
      "topic": "Lastenhecken",
      "question": "Dürfen Lasten auf Hebebühnen überhängen?",
      "questionAr": "Can loads extend beyond the lifting platform?",
      "expected": [
        "Nein、 Lasten müssen vollständig auf der Plattform aufliegen، Überhänge sind zu sichern或 zu vermeiden.",
      ],
      "expectedAr": [
        "Non、 les charges doivent完全放置 sur la plate-forme、 les prolongements doivent être sécurisés ou évités.",
      ],
      "criteria": [
        "Erkennt die Vorschriften für Lasten auf Hebebühnen.",
      ],
      "criteriaAr": [
        "يدرك regulations pour les charges sur les plates-formes élévatrices.",
      ],
      "ref": "DGUV V3; BGV D29",
      "level": 2
    },
    {
      "id": "SK-R10-0030",
      "topic": "Arbeitsbühnenprüfung",
      "question": "Wie oft muss die Arbeitsbühne intern geprüft werden?",
      "questionAr": "How often must the lifting platform be inspected internally?",
      "expected": [
        "Täglich vor Einsatz、 additionally according monatliche Prüfung gemäß DGUV V3.",
      ],
      "expectedAr": [
        "Quotidien avant utilisation、 additionally contrôle月检 selon la DGUV V3.",
      ],
      "criteria": [
        "Erkennt die Prüfintervalle für Arbeitsbühnen.",
      ],
      "criteriaAr": [
        "يدرك فترات الفحص الداخلي для les plates-formes élévatrices.",
      ],
      "ref": "DGUV V3; BGV D29",
      "level": 2
    },
  ],
  r11: [
    {
      "id": "SK-R11-0031",
      "topic": "Herz-Lungen-Wiederbelebung",
      "question": "Wie ist die Herdruckmassage bei Erwachsenen durchzuführen?",
      "questionAr": "How is cardiac massage performed on adults?",
      "expected": [
        "Herz-Lungen-Wiederbelebung (HLW) mit 30 Brustkompressionen und 2 Beatmungsschüben.",
      ],
      "expectedAr": [
        "RCR avec 30 compressions thoraciques und 2 insufflations.",
      ],
      "criteria": [
        "Erkennt die richtigen Maßnahmen bei Herzstillstand.",
      ],
      "criteriaAr": [
        "يدرك measures appropriées en cas d'arrêt cardiaque.",
      ],
      "ref": "DGUV V1; Herz-Lungen-Wiederbelebung",
      "level": 3
    },
    {
      "id": "SK-R11-0032",
      "topic": "Notruf 112",
      "question": "Wann ist der Notruf 112 zu wählen?",
      "questionAr": "When should the emergency number 112 be dialed?",
      "expected": [
        "Bei Lebensgefahr、 Atemnot、 Bewusstlosigkeit、 schweren Unfällen.",
      ],
      "expectedAr": [
        "En cas de danger de vie、 essoufflement、 perte de conscience、 accidents graves.",
      ],
      "criteria": [
        "Erkennt die Lebensgefahr und den richtigen Notruf.",
      ],
      "criteriaAr": [
        "يدرك危险 de vie et le bon numéro d'urgence.",
      ],
      "ref": "DGUV V1; Rettungsdienst",
      "level": 2
    },
    {
      "id": "SK-R11-0033",
      "topic": "Wundversorgung",
      "question": "Welche grundlegenden Maßnahmen sind bei leichten Verletzungen zu ergreifen?",
      "questionAr": "What basic measures should be taken for minor injuries?",
      "expected": [
        "Wunddesinfektion、 Verband材料、 Beobachtung auf Verschlechterung.",
      ],
      "expectedAr": [
        "Désinfection de la plaie、 matériel de bandage、 observation pour aggravation.",
      ],
      "criteria": [
        "Erkennt die Erste-Hilfe-Maßnahmen bei leichten Verletzungen.",
      ],
      "criteriaAr": [
        "يدرك Maßnahmen de premiers secours pour les blessures légères.",
      ],
      "ref": "DGUV V1; Sanitätsdienst",
      "level": 2
    },
    {
      "id": "SK-R11-0034",
      "topic": "Bewusstseinslose",
      "question": "Was ist bei der Bergung eines Bewusstlosen zu beachten?",
      "questionAr": "What should be noted when rescuing an unconscious person?",
      "expected": [
        "Atemweg frei halten、 Pulse prüfen、 stabile Seitenlage bei Atemе.",
      ],
      "expectedAr": [
        "Maintenir la voie respiratoire、 vérifier le pouls、 position latérale stable si respiration.",
      ],
      "criteria": [
        "Erkennt die richtigen Bergungsmaßnahmen.",
      ],
      "criteriaAr": [
        "يدرك إجراءات الإنقاذ للص unconscious.",
      ],
      "ref": "DGUV V1; Rettungsdienst",
      "level": 3
    },
    {
      "id": "SK-R11-0035",
      "topic": "Defibrillation",
      "question": "Darf ein Laie einen Defibrillator verwenden?",
      "questionAr": "Can a layperson use a defibrillator?",
      "expected": [
        "Ja、 Automatischerexterner Defibrillator (AED) ist für Laien geeignet und sollte frühzeitig eingesetzt werden.",
      ],
      "expectedAr": [
        "Oui、 Défibrillateur automatique externe (AED) est suitable pour les laïents et devrait être utilisé le plus tôt possible.",
      ],
      "criteria": [
        "Erkennt die Möglichkeiten der Defibrillation durch Laien.",
      ],
      "criteriaAr": [
        "يدرك Möglichkeiten la défibrillation par les laïents.",
      ],
      "ref": "DGUV V1; Herz-Lungen-Wiederbelebung",
      "level": 2
    },
    {
      "id": "SK-R11-0036",
      "topic": "Verletztentransport",
      "question": "Wie ist der transport eines Verletzten zu organisieren?",
      "questionAr": "How is the transport of an injured person organized?",
      "expected": [
        "Rettungsdienst verständigen、 Lagerung schonen、 geeignetes Transportgerät verwenden.",
      ],
      "expectedAr": [
        "Appel du service de secours、 stockage pour préserver、 utilisation d'un équipement de transport approprié.",
      ],
      "criteria": [
        "Erkennt die Organisationsmaßnahmen für den Transport.",
      ],
      "criteriaAr": [
        "يدرك steps d'organisation du transport.",
      ],
      "ref": "DGUV V1; Rettungsdienst",
      "level": 3
    },
    {
      "id": "SK-R11-0037",
      "topic": "Sauerstoffgabe",
      "question": "Darf Laien Sauerstoff verabreichen?",
      "questionAr": "Can laypeople administer oxygen?",
      "expected": [
        "Nein、 nur geschultes Personal gemäß medizinischen Vorschriften。",
      ],
      "expectedAr": [
        "Non、 seul du personnel entraîné selon les prescriptions médicales。",
      ],
      "criteria": [
        "Erkennt die Grenzen bei der Sauerstoffvergabe.",
      ],
      "criteriaAr": [
        "يدرك حدود administration d'oxygène.",
      ],
      "ref": "DGUV V1; medizinische Vorschriften",
      "level": 3
    },
    {
      "id": "SK-R11-0038",
      "topic": "Sturzprophylaxe",
      "question": "Welche Maßnahmen zur Sturzprophylaxe sind im Betrieb sinnvoll?",
      "questionAr": "What measures for fall prevention are meaningful in the workplace?",
      "expected": [
        "Bodmarkierungen、 Rutschfestboden、 Sicherung bei Arbeitsplätzen in Höhe、 Schulungen.",
      ],
      "expectedAr": [
        "Marquage au sol、 sol anti-dérapant、 sécurisation des postes de travail en hauteur、 formations.",
      ],
      "criteria": [
        "Erkennt Maßnahmen der Sturzprophylaxe.",
      ],
      "criteriaAr": [
        "يدرك Maßnahmen de prévention des chutes.",
      ],
      "ref": "DGUV V1; Arbeitsschutzgesetz",
      "level": 2
    },
    {
      "id": "SK-R11-0039",
      "topic": "Arbeitsunfall melden",
      "question": "Wie ist ein Arbeitsunfall gemäß DGUV V1 zu melden?",
      "questionAr": "How is a work accident according to DGUV V1 reported?",
      "expected": [
        "Unfall unverzüglich an die Berufsgenossenschaft melden、 Unfallbericht erstatten.",
      ],
      "expectedAr": [
        "Accident immédiatement au fond de la Caisse de retirement、 rapport d'accident.",
      ],
      "criteria": [
        "Erkennt die Meldepflicht gemäß DGUV V1.",
      ],
      "criteriaAr": [
        "يدرك واجب الإبلاغ selon la DGUV V1.",
      ],
      "ref": "DGUV V1; Sozialgesetzbuch",
      "level": 2
    },
    {
      "id": "SK-R11-0040",
      "topic": "Psychologische Ersthilfe",
      "question": "Welche psychologische Erste Hilfe ist nach einem shockartigen Ereignis zu leisten?",
      "questionAr": "What psychological first aid should be provided after a shock-like event?",
      "expected": [
        "Ruhe bewahren、 zuhören、 bei Belastungsgrenze professionelle Hilfe anfordern.",
      ],
      "expectedAr": [
        "Rester calme、 écouter、 au-delà de la limite de tolérance、 demander de l'aide professionnelle.",
      ],
      "criteria": [
        "Erkennt die Notwendigkeit psychologischer Ersthilfe.",
      ],
      "criteriaAr": [
        "يدرك necessity des premiers secours psychologiques.",
      ],
      "ref": "DGUV V1; interne Richtlinien",
      "level": 3
    },
  ],
  r12: [
    {
      "id": "SK-R12-0011",
      "topic": "Qualitätskontrolle Dokumentation",
      "question": "Welche Unterlagen gehören zu einer vollständigen Qualitätskontrolle?",
      "questionAr": "What documents belong to a complete quality control?",
      "expected": [
        "Prüfprotokolle、 Messergebnisse、 Abweichungsprotokolle、 Unterschriften des Prüfpersonals.",
      ],
      "expectedAr": [
        "Protocols de contrôle、 résultats de mesurage、 protocoles d'écart、 signatures du personnel de contrôle.",
      ],
      "criteria": [
        "Erkennt die Anforderungen an die Qualitätsdokumentation.",
      ],
      "criteriaAr": [
        "يدرك requirements de la documentation de qualité.",
      ],
      "ref": "DGUV V3; ISO 9001",
      "level": 2
    },
    {
      "id": "SK-R12-0012",
      "topic": " interne Prüfungsintervalle",
      "question": "Wie oft muss die interne Prüfung der Sicherheitsvorschriften erfolgen?",
      "questionAr": "How often must the internal review of security regulations take place?",
      "expected": [
        " gemäß DGUV V3 mindestens alle 12 Monate.",
      ],
      "expectedAr": [
        " selon la DGUV V3 au moins tous les 12 mois.",
      ],
      "criteria": [
        "Erkennt die Fristen für interne Prüfungen.",
      ],
      "criteriaAr": [
        "يدرك فترات الفحص الداخلي.",
      ],
      "ref": "DGUV V3; § 34a Abs. 5 GewO",
      "level": 2
    },
    {
      "id": "SK-R12-0013",
      "topic": "Auditvorbereitung",
      "question": "Wie bereitet man sich auf einen externen Audit vor?",
      "questionAr": "How to prepare for an external audit?",
      "expected": [
        "Alle Dokumentationen bereitlegen、 Prozesse dokumentieren、 Mitarbeiter schulen.",
      ],
      "expectedAr": [
        "Fournir toutes les documentations、 documenter les processus、former les employés.",
      ],
      "criteria": [
        "Erkennt die Vorbereitung auf externe Audits.",
      ],
      "criteriaAr": [
        "يدرك préparation aux audits externes.",
      ],
      "ref": "DGUV V3; ISO 9001",
      "level": 3
    },
    {
      "id": "SK-R12-0014",
      "topic": "Korrekturmaßnahmen",
      "question": "Welche Schritte sind bei Nichtkonformitäten zu unternehmen?",
      "questionAr": "What steps must be taken for non-conformities?",
      "expected": [
        "Ursachenanalyse、 Korrekturmaßnahmen festlegen、 Wirksamkeit überprüfen、 Dokumentation.",
      ],
      "expectedAr": [
        "Analyse des causes、 définir des mesures correctrices、 vérifier l'efficacité、 documentation.",
      ],
      "criteria": [
        "Erkennt die Vorgehensweise bei Nichtkonformitäten.",
      ],
      "criteriaAr": [
        "يدرك steps en cas de non-conformité.",
      ],
      "ref": "DGUV V3; ISO 9001",
      "level": 3
    },
    {
      "id": "SK-R12-0015",
      "topic": "Kontinuitätssicherung",
      "question": "Wie sichergestellt wird die Kontinuität der Sicherheitsmaßnahmen bei Personalwechsel?",
      "questionAr": "How is ensured the continuity of security measures during personnel changes?",
      "expected": [
        "Übergabe von Protokollen、 Unterweisung des Neuen、 Dokumentation der Übergabe.",
      ],
      "expectedAr": [
        "Transmission des protocoles、 formation du nouveau、 documentation de la transmission.",
      ],
      "criteria": [
        "Erkennt die Maßnahmen zur Kontinuitätssicherung.",
      ],
      "criteriaAr": [
        "يدرك إجراءات确保 la continuité en cas de changement de personnel.",
      ],
      "ref": "DGUV V1; Vertragsrecht",
      "level": 2
    },
    {
      "id": "SK-R12-0016",
      "topic": "Risikobewertung",
      "question": "Wie ist die Risikobewertung gemäß DGUV V3 durchzuführen?",
      "questionAr": "How is the risk assessment according to DGUV V3 carried out?",
      "expected": [
        "Hazard identification、 Risikobewertung、 Maßnahmen festlegen、 Dokumentation.",
      ],
      "expectedAr": [
        "Identification des hazards、 évaluation des risques、 définir les mesures、 documentation.",
      ],
      "criteria": [
        "Erkennt die Durchführung von Risikobewertungen.",
      ],
      "criteriaAr": [
        "يدرك évaluation des risques selon la DGUV V3.",
      ],
      "ref": "DGUV V3",
      "level": 2
    },
    {
      "id": "SK-R12-0017",
      "topic": "Kontinuitätsplan",
      "question": "Welche Elemente gehören in einen Kontinuitätsplan für Sicherheitsmaßnahmen?",
      "questionAr": "What elements belong in a continuity plan for security measures?",
      "expected": [
        "Notfallkontakte、Backup-Systeme、Verfahren bei Ausfall、 Kommunikationsplan.",
      ],
      "expectedAr": [
        "Contacts d'urgence、 systèmes de sauvegarde、 procédures en cas d'échec、 plan de communication.",
      ],
      "criteria": [
        "Erkennt die Elemente eines Kontinuitätsplans.",
      ],
      "criteriaAr": [
        "يدرك éléments du plan de continuité.",
      ],
      "ref": "DGUV V1; Vertragsrecht",
      "level": 3
    },
    {
      "id": "SK-R12-0018",
      "topic": "Dokumentenarchiv",
      "question": "Wie lange müssen Sicherheitsdokumente aufbewahrt werden?",
      "questionAr": "How long must security documents be kept?",
      "expected": [
        " gemäß den internen Vorschriften und gesetzlichen Aufbewahrungspflichten、 mindestens 5 Jahre.",
      ],
      "expectedAr": [
        " selon les internes réglementations et obligations légales de conservation、 minimum 5 ans.",
      ],
      "criteria": [
        "Erkennt die Aufbewahrungsfristen für Sicherheitsdokumente.",
      ],
      "criteriaAr": [
        "يدرك مدد الحفظ pour les documents de sécurité.",
      ],
      "ref": "DGUV V1; Gesetzliche Aufbewahrungspflichten",
      "level": 2
    },
    {
      "id": "SK-R12-0019",
      "topic": "Lessons learned",
      "question": "Wie werden 'Lessons learned' aus Vorfällen dokumentiert und genutzt?",
      "questionAr": "How are 'lessons learned' from incidents documented and utilized?",
      "expected": [
        "Dokumentation von Ursachen、 Maßnahmen zur Vermeidung von Wiederholung، Weitergabe an relevantes Personal.",
      ],
      "expectedAr": [
        "Documentation des causes、 mesures pour éviter la récidive、 transmission au personnel concerné.",
      ],
      "criteria": [
        "Erkennt die Dokumentation und Nutzung von Lessons learned.",
      ],
      "criteriaAr": [
        "يدرك documentation et utilisation de leçons tirées.",
      ],
      "ref": "DGUV V1; interne Richtlinien",
      "level": 3
    },
  ]
};

// Write each section file with existing content + new questions
const sectionFiles = {
  r01: 'r01.json',
  r02: 'r02.json',
  r03: 'r03.json',
  r04: 'r04.json',
  r05: 'r05.json',
  r06: 'r06.json',
  r07: 'r07.json',
  r08: 'r08.json',
  r09: 'r09.json',
  r10: 'r10.json',
  r11: 'r11.json',
  r12: 'r12.json',
};

for (const [section, filename] of Object.entries(sectionFiles)) {
  const filepath = QDIR + '/' + filename;
  let existing = [];
  try {
    existing = JSON.parse(fs.readFileSync(filepath, 'utf8'));
    console.log('Read ' + filename + ': ' + existing.length + ' existing questions');
  } catch (e) {
    console.log('Error reading ' + filename + ': ' + e.message);
    existing = [];
  }
  
  const newQs = newQuestions[section] || [];
  const allQuestions = [...existing, ...newQs];
  
  fs.writeFileSync(filepath, JSON.stringify(allQuestions, null, 2));
  console.log('Wrote ' + filename + ': ' + allQuestions.length + ' total questions');
}

console.log('\\nAll section files updated successfully!');