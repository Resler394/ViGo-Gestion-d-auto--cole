import type {
  BackupRecord,
  Candidate,
  CandidateStage,
  ExamSession,
  Expense,
  Instructor,
  Payment,
  SchoolSettings,
  TrainingSession,
  Vehicle,
  VigoDatabase,
} from '../src/types';

export function createSeedDatabase(): VigoDatabase {
  const settings: SchoolSettings = {
    schoolNameFr: 'Auto-École El Amel (démo)',
    schoolNameAr: 'مدرسة السياقة الأمل',
    address: 'Cité des 200 logements, bâtiment C, local n° 3\nBab Ezzouar, 16 - Alger',
    phone: '0550 00 00 00',
    agrement: 'N° 16/2020/000',
    cashierName: 'admin',
    referenceDate: '2026-11-19',
    categoryFees: {
      B: 28000,
      A: 18000,
      A1: 16000,
      C: 38000,
      D: 42000,
      E: 35000,
    },
    minCodeHours: 25,
    minDrivingHours: 30,
    adjournmentDelayDays: 15,
    autoBackup: true,
    backupRetention: 30,
    usbPath: 'E:\\Sauvegardes',
  };

  const instructors: Instructor[] = [
    {
      id: 'inst-1',
      name: 'FERHAT Omar',
      nameAr: 'فرحات عمر',
      phone: '0551 12 34 56',
      specialty: 'Conduite',
      vehicleId: 'veh-1',
      active: true,
      hireDate: '2021-03-10',
    },
    {
      id: 'inst-2',
      name: 'DJEBBAR Rachid',
      nameAr: 'جبار رشيد',
      phone: '0552 23 45 67',
      specialty: 'Tous',
      vehicleId: 'veh-2',
      active: true,
      hireDate: '2020-09-01',
    },
    {
      id: 'inst-3',
      name: 'SLIMANI Nadia',
      nameAr: 'سليماني نادية',
      phone: '0553 34 56 78',
      specialty: 'Tous',
      vehicleId: 'veh-3',
      active: true,
      hireDate: '2022-01-15',
    },
  ];

  const vehicles: Vehicle[] = [
    {
      id: 'veh-1',
      plate: '00789-115-16',
      brand: 'Dacia',
      model: 'Sandero Stepway',
      year: 2015,
      instructorId: 'inst-1',
      mileage: 142500,
      insuranceExpiry: '2026-11-16',
      technicalControlExpiry: '2027-04-12',
      nextOilChangeDate: '2026-12-04',
      status: 'En service',
    },
    {
      id: 'veh-2',
      plate: '00123-118-16',
      brand: 'Renault',
      model: 'Clio 4',
      year: 2018,
      instructorId: 'inst-2',
      mileage: 98400,
      insuranceExpiry: '2026-11-29',
      technicalControlExpiry: '2027-06-18',
      nextOilChangeDate: '2027-01-20',
      status: 'En service',
    },
    {
      id: 'veh-3',
      plate: '00456-120-16',
      brand: 'Peugeot',
      model: '208',
      year: 2020,
      instructorId: 'inst-3',
      mileage: 64200,
      insuranceExpiry: '2027-03-10',
      technicalControlExpiry: '2027-05-25',
      nextOilChangeDate: '2026-12-05',
      status: 'En service',
    },
  ];

  const namedCandidates: Array<{
    id: string;
    dossierNumber: string;
    lastName: string;
    firstName: string;
    lastNameAr: string;
    firstNameAr: string;
    gender: 'Homme' | 'Femme';
    birthDate: string;
    phone: string;
    stage: CandidateStage;
    paid: number;
    codeHours: number;
    drivingHours: number;
    failuresCount?: number;
    lastFailureDate?: string;
  }> = [
    {
      id: 'cand-1',
      dossierNumber: '2026/0016',
      lastName: 'HADDAD',
      firstName: 'Yasmine',
      lastNameAr: 'حداد',
      firstNameAr: 'ياسمين',
      gender: 'Femme',
      birthDate: '2003-05-12',
      phone: '0554 11 22 33',
      stage: 'Circulation',
      paid: 28000,
      codeHours: 26,
      drivingHours: 30,
    },
    {
      id: 'cand-2',
      dossierNumber: '2026/0017',
      lastName: 'BOUZID',
      firstName: 'Nassim',
      lastNameAr: 'بوزيد',
      firstNameAr: 'نسيم',
      gender: 'Homme',
      birthDate: '2001-08-21',
      phone: '0662 18 29 30',
      stage: 'Créneau',
      paid: 20000,
      codeHours: 25,
      drivingHours: 24,
    },
    {
      id: 'cand-3',
      dossierNumber: '2026/0018',
      lastName: 'CHERIF',
      firstName: 'Karim',
      lastNameAr: 'شريف',
      firstNameAr: 'كريم',
      gender: 'Homme',
      birthDate: '2002-11-04',
      phone: '0770 41 52 63',
      stage: 'Créneau',
      paid: 18000,
      codeHours: 25,
      drivingHours: 26,
    },
    {
      id: 'cand-4',
      dossierNumber: '2026/0019',
      lastName: 'AMRANI',
      firstName: 'Imane',
      lastNameAr: 'عمراني',
      firstNameAr: 'إيمان',
      gender: 'Femme',
      birthDate: '2004-02-17',
      phone: '0558 77 88 99',
      stage: 'Circulation',
      paid: 28000,
      codeHours: 25,
      drivingHours: 28,
    },
    {
      id: 'cand-5',
      dossierNumber: '2026/0020',
      lastName: 'OUALI',
      firstName: 'Amine',
      lastNameAr: 'والي',
      firstNameAr: 'أمين',
      gender: 'Homme',
      birthDate: '2003-07-09',
      phone: '0663 44 55 66',
      stage: 'Circulation',
      paid: 20000,
      codeHours: 25,
      drivingHours: 26,
    },
    {
      id: 'cand-6',
      dossierNumber: '2026/0021',
      lastName: 'SAIDI',
      firstName: 'Riad',
      lastNameAr: 'سعيدي',
      firstNameAr: 'رياض',
      gender: 'Homme',
      birthDate: '2000-12-03',
      phone: '0771 90 12 34',
      stage: 'Créneau',
      paid: 15000,
      codeHours: 25,
      drivingHours: 22,
    },
    {
      id: 'cand-7',
      dossierNumber: '2026/0022',
      lastName: 'CHERIF',
      firstName: 'Riad',
      lastNameAr: 'شريف',
      firstNameAr: 'رياض',
      gender: 'Homme',
      birthDate: '2002-04-28',
      phone: '0556 32 43 54',
      stage: 'Créneau',
      paid: 28000,
      codeHours: 25,
      drivingHours: 29,
    },
    {
      id: 'cand-8',
      dossierNumber: '2026/0023',
      lastName: 'AMRANI',
      firstName: 'Amine',
      lastNameAr: 'عمراني',
      firstNameAr: 'أمين',
      gender: 'Homme',
      birthDate: '2001-01-19',
      phone: '0665 11 00 22',
      stage: 'Créneau',
      paid: 28000,
      codeHours: 25,
      drivingHours: 28,
    },
    {
      id: 'cand-9',
      dossierNumber: '2026/0024',
      lastName: 'OUALI',
      firstName: 'Lina',
      lastNameAr: 'والي',
      firstNameAr: 'لينة',
      gender: 'Femme',
      birthDate: '2004-09-14',
      phone: '0559 65 43 21',
      stage: 'Code',
      paid: 15000,
      codeHours: 22,
      drivingHours: 6,
    },
    {
      id: 'cand-10',
      dossierNumber: '2026/0025',
      lastName: 'SAIDI',
      firstName: 'Yasmine',
      lastNameAr: 'سعيدي',
      firstNameAr: 'ياسمين',
      gender: 'Femme',
      birthDate: '1989-06-11',
      phone: '0667 89 01 23',
      stage: 'Circulation',
      paid: 28000,
      codeHours: 25,
      drivingHours: 27,
      failuresCount: 1,
      lastFailureDate: '2026-11-01',
    },
    {
      id: 'cand-11',
      dossierNumber: '2026/0026',
      lastName: 'GHARBI',
      firstName: 'Sofiane',
      lastNameAr: 'غربي',
      firstNameAr: 'سفيان',
      gender: 'Homme',
      birthDate: '1988-03-25',
      phone: '0772 33 44 55',
      stage: 'Circulation',
      paid: 28000,
      codeHours: 25,
      drivingHours: 26,
    },
    {
      id: 'cand-12',
      dossierNumber: '2026/0064',
      lastName: 'MEZIANE',
      firstName: 'Yacine',
      lastNameAr: 'مزيان',
      firstNameAr: 'ياسين',
      gender: 'Homme',
      birthDate: '2006-03-14',
      phone: '0661 23 45 67',
      stage: 'Circulation',
      paid: 15000,
      codeHours: 25,
      drivingHours: 30,
    },
  ];

  const candidates: Candidate[] = [];
  const payments: Payment[] = [];
  let paymentSeq = 1;

  // 14 Permis obtenus in 2026 (dossiers 2026/0001 - 2026/0014)
  const alumniNames = [
    ['BENALI', 'Mohamed', 'بن علي', 'محمد'],
    ['KHELIFI', 'Sarah', 'خليفي', 'سارة'],
    ['MANSOURI', 'Walid', 'منصوري', 'وليد'],
    ['TOUMI', 'Meriem', 'تومي', 'مريم'],
    ['ZIANI', 'Bilal', 'زياني', 'بلال'],
    ['BELKACEM', 'Ines', 'بلقاسم', 'إيناس'],
    ['HAMDI', 'Adel', 'حمدي', 'عادل'],
    ['LARBI', 'Samira', 'لعربي', 'سميرة'],
    ['MOKHTARI', 'Farid', 'مختاري', 'فريد'],
    ['KACI', 'Nour', 'قاسي', 'نور'],
    ['BRAHIMI', 'Hakim', 'ابراهيمي', 'حكيم'],
    ['DJEMAI', 'Leila', 'جماعي', 'ليلى'],
    ['REKIK', 'Mourad', 'رقيق', 'مراد'],
    ['YAHIAOUI', 'Salim', 'يحياوي', 'سليم'],
  ];

  alumniNames.forEach(([ln, fn, lna, fna], idx) => {
    const num = String(idx + 1).padStart(4, '0');
    const cid = `alumni-${idx + 1}`;
    const regDate = `2026-${String((idx % 7) + 1).padStart(2, '0')}-05`;
    const permitDate = `2026-${String(Math.min(10, (idx % 7) + 3)).padStart(2, '0')}-18`;
    candidates.push({
      id: cid,
      dossierNumber: `2026/${num}`,
      lastName: ln,
      firstName: fn,
      lastNameAr: lna,
      firstNameAr: fna,
      gender: idx % 2 === 1 ? 'Femme' : 'Homme',
      birthDate: `199${idx % 9}-04-12`,
      birthPlace: 'Alger',
      fatherName: 'Ali',
      motherName: 'Fatima',
      nin: `1000${1990 + idx}12345678`,
      idCardNumber: `1000${idx + 100}`,
      bloodGroup: 'O+',
      phone: `0550 ${String(10 + idx).padStart(2, '0')} 20 30`,
      address: 'Bab Ezzouar, 16 - Alger',
      category: 'B',
      registrationDate: regDate,
      fileDepositDate: regDate,
      totalFee: 28000,
      documents: {
        birthCert: true,
        medicalCert: true,
        photos: true,
        idCopy: true,
        residence: true,
      },
      stage: 'Permis obtenu',
      status: 'Terminé',
      codePassedDate: `2026-${String((idx % 7) + 2).padStart(2, '0')}-01`,
      creneauPassedDate: `2026-${String((idx % 7) + 2).padStart(2, '0')}-20`,
      circulationPassedDate: permitDate,
      permitDate,
      failuresCount: 0,
      extraCodeHours: 25,
      extraDrivingHours: 30,
      createdAt: `${regDate}T09:00:00Z`,
    });
    payments.push({
      id: `pay-${paymentSeq}`,
      receiptNumber: `2026-${String(paymentSeq).padStart(5, '0')}`,
      candidateId: cid,
      date: regDate,
      amount: 28000,
      method: 'Espèces',
      object: 'Solde formation',
    });
    paymentSeq += 1;
  });

  // Add dossier 2026/0015 + named candidates + remaining active candidates to total 49 en formation
  // We need total unpaid across all active candidates = 478 000 DA!
  // Let's track remaining balance carefully.
  let remainingTarget = 478000;

  for (const nc of namedCandidates) {
    const unpaid = 28000 - nc.paid;
    remainingTarget -= unpaid;
    candidates.push({
      id: nc.id,
      dossierNumber: nc.dossierNumber,
      lastName: nc.lastName,
      firstName: nc.firstName,
      lastNameAr: nc.lastNameAr,
      firstNameAr: nc.firstNameAr,
      gender: nc.gender,
      birthDate: nc.birthDate,
      birthPlace: 'Alger',
      fatherName: 'Mohamed',
      motherName: 'Kheira',
      nin: '100061234567890123',
      idCardNumber: '204958172',
      bloodGroup: 'A+',
      phone: nc.phone,
      address: 'Bab Ezzouar, 16 - Alger',
      category: 'B',
      registrationDate: nc.id === 'cand-12' ? '2026-11-19' : '2026-10-05',
      fileDepositDate: nc.id === 'cand-12' ? '2026-11-19' : '2026-10-05',
      totalFee: 28000,
      documents: {
        birthCert: true,
        medicalCert: true,
        photos: true,
        idCopy: true,
        residence: nc.id !== 'cand-9',
      },
      stage: nc.stage,
      status: 'En formation',
      codePassedDate: nc.stage !== 'Code' ? '2026-10-26' : undefined,
      creneauPassedDate: nc.stage === 'Circulation' ? '2026-11-08' : undefined,
      failuresCount: nc.failuresCount ?? 0,
      lastFailureDate: nc.lastFailureDate,
      extraCodeHours: nc.codeHours,
      extraDrivingHours: nc.drivingHours,
      createdAt: nc.id === 'cand-12' ? '2026-11-19T08:05:00Z' : '2026-10-05T09:00:00Z',
    });

    if (nc.paid > 0) {
      // Important: cand-12 (MEZIANE Yacine) paid 15 000 DA TODAY (2026-11-19) -> Encaissé aujourd'hui = 15 000 DA!
      const payDate = nc.id === 'cand-12' ? '2026-11-19' : '2026-10-06';
      payments.push({
        id: `pay-${paymentSeq}`,
        receiptNumber: nc.id === 'cand-12' ? '2026-00058' : `2026-${String(paymentSeq).padStart(5, '0')}`,
        candidateId: nc.id,
        date: payDate,
        amount: nc.paid,
        method: 'Espèces',
        object: nc.id === 'cand-12' ? "Frais d'inscription" : 'Tranche formation',
      });
      paymentSeq += 1;
    }
  }

  // Fill remaining 37 active candidates (dossiers 0015, and 0027..0062) so total En formation = 49
  const extraDossierNums = ['0015'];
  for (let d = 27; d <= 62; d++) {
    extraDossierNums.push(String(d).padStart(4, '0'));
  }

  const firstNamesM = ['Mehdi', 'Youcef', 'Anis', 'Tarek', 'Samir', 'Nabil', 'Kamel', 'Sami'];
  const firstNamesF = ['Melissa', 'Kenza', 'Amira', 'Lydia', 'Dounia', 'Chaima', 'Rania', 'Sonia'];
  const lastNames = ['BENSALEM', 'MEKHLOUF', 'BOUDJEMAA', 'AZZI', 'KADRI', 'RAHMANI', 'MADANI', 'SAHRAOUI', 'TALEB', 'ZIDANE'];

  extraDossierNums.forEach((dNum, idx) => {
    const cid = `cand-extra-${idx + 1}`;
    const isFemale = idx % 2 === 1;
    const ln = lastNames[idx % lastNames.length];
    const fn = isFemale ? firstNamesF[idx % firstNamesF.length] : firstNamesM[idx % firstNamesM.length];
    const stage: CandidateStage = idx % 3 === 0 ? 'Code' : idx % 3 === 1 ? 'Créneau' : 'Circulation';

    // Allocate exact unpaid amounts so total Reste à recouvrir = 478 000 DA
    let unpaid = 0;
    if (remainingTarget > 0) {
      if (idx === extraDossierNums.length - 1) {
        unpaid = Math.min(28000, remainingTarget);
      } else if (remainingTarget >= 12000) {
        unpaid = idx % 2 === 0 ? 13000 : 10000;
      } else {
        unpaid = remainingTarget;
      }
      if (unpaid > remainingTarget) unpaid = remainingTarget;
      remainingTarget -= unpaid;
    }
    const paid = 28000 - unpaid;

    candidates.push({
      id: cid,
      dossierNumber: `2026/${dNum}`,
      lastName: ln,
      firstName: fn,
      lastNameAr: 'مترشح',
      firstNameAr: isFemale ? 'مترشحة' : 'أمين',
      gender: isFemale ? 'Femme' : 'Homme',
      birthDate: `200${(idx % 5) + 1}-0${(idx % 8) + 1}-15`,
      birthPlace: 'Alger',
      fatherName: 'Ahmed',
      motherName: 'Meriem',
      nin: `1000${2000 + idx}98765432`,
      idCardNumber: `3000${idx + 10}`,
      bloodGroup: 'B+',
      phone: `066${idx % 9} ${String(20 + (idx % 70)).padStart(2, '0')} 45 10`,
      address: 'Alger',
      category: 'B',
      registrationDate: '2026-09-20',
      fileDepositDate: '2026-09-20',
      totalFee: 28000,
      documents: {
        birthCert: true,
        medicalCert: true,
        photos: true,
        idCopy: true,
        residence: true,
      },
      stage,
      status: 'En formation',
      codePassedDate: stage !== 'Code' ? '2026-10-15' : undefined,
      creneauPassedDate: stage === 'Circulation' ? '2026-11-02' : undefined,
      failuresCount: 0,
      extraCodeHours: stage === 'Code' ? 18 : 25,
      extraDrivingHours: stage === 'Code' ? 0 : stage === 'Créneau' ? 18 : 26,
      createdAt: '2026-09-20T10:00:00Z',
    });

    if (paid > 0) {
      payments.push({
        id: `pay-${paymentSeq}`,
        receiptNumber: `2026-${String(paymentSeq).padStart(5, '0')}`,
        candidateId: cid,
        date: '2026-09-22',
        amount: paid,
        method: idx % 4 === 0 ? 'CCP' : 'Espèces',
        object: 'Tranche formation',
      });
      paymentSeq += 1;
    }
  });

  // Sort candidates by dossier number ascending
  candidates.sort((a, b) => a.dossierNumber.localeCompare(b.dossierNumber));

  const sessions: TrainingSession[] = [
    // Today: Thursday 2026-11-19 (9 sessions matching screenshot!)
    {
      id: 'sess-1',
      type: 'Circulation',
      date: '2026-11-19',
      startTime: '08:00',
      durationMinutes: 60,
      instructorId: 'inst-1',
      vehicleId: 'veh-1',
      candidateIds: ['cand-1'],
      status: 'Planifiée',
    },
    {
      id: 'sess-2',
      type: 'Circulation',
      date: '2026-11-19',
      startTime: '09:00',
      durationMinutes: 60,
      instructorId: 'inst-2',
      vehicleId: 'veh-2',
      candidateIds: ['cand-2'],
      status: 'Planifiée',
    },
    {
      id: 'sess-3',
      type: 'Circulation',
      date: '2026-11-19',
      startTime: '10:00',
      durationMinutes: 60,
      instructorId: 'inst-3',
      vehicleId: 'veh-3',
      candidateIds: ['cand-2'],
      status: 'Planifiée',
    },
    {
      id: 'sess-4',
      type: 'Circulation',
      date: '2026-11-19',
      startTime: '14:00',
      durationMinutes: 60,
      instructorId: 'inst-2',
      vehicleId: 'veh-2',
      candidateIds: ['cand-3'],
      status: 'Planifiée',
    },
    {
      id: 'sess-5',
      type: 'Circulation',
      date: '2026-11-19',
      startTime: '14:00',
      durationMinutes: 60,
      instructorId: 'inst-1',
      vehicleId: 'veh-1',
      candidateIds: ['cand-4'],
      status: 'Planifiée',
    },
    {
      id: 'sess-6',
      type: 'Circulation',
      date: '2026-11-19',
      startTime: '15:00',
      durationMinutes: 60,
      instructorId: 'inst-2',
      vehicleId: 'veh-2',
      candidateIds: ['cand-5'],
      status: 'Planifiée',
    },
    {
      id: 'sess-7',
      type: 'Créneau',
      date: '2026-11-19',
      startTime: '15:00',
      durationMinutes: 60,
      instructorId: 'inst-3',
      vehicleId: 'veh-3',
      candidateIds: ['cand-6'],
      status: 'Planifiée',
    },
    {
      id: 'sess-8',
      type: 'Circulation',
      date: '2026-11-19',
      startTime: '15:00',
      durationMinutes: 60,
      instructorId: 'inst-1',
      vehicleId: 'veh-1',
      candidateIds: ['cand-7'],
      status: 'Planifiée',
    },
    {
      id: 'sess-9',
      type: 'Circulation',
      date: '2026-11-19',
      startTime: '16:00',
      durationMinutes: 60,
      instructorId: 'inst-1',
      vehicleId: 'veh-1',
      candidateIds: ['cand-12'],
      status: 'Planifiée',
    },
    // Earlier in week (14/11 - 20/11) matching Planning video
    {
      id: 'sess-10',
      type: 'Circulation',
      date: '2026-11-14',
      startTime: '11:00',
      durationMinutes: 60,
      instructorId: 'inst-2',
      vehicleId: 'veh-2',
      candidateIds: ['cand-6'],
      status: 'Effectuée',
    },
    {
      id: 'sess-11',
      type: 'Circulation',
      date: '2026-11-14',
      startTime: '17:00',
      durationMinutes: 60,
      instructorId: 'inst-3',
      vehicleId: 'veh-3',
      candidateIds: ['cand-9'],
      status: 'Effectuée',
    },
    {
      id: 'sess-12',
      type: 'Code',
      date: '2026-11-14',
      startTime: '17:00',
      durationMinutes: 120,
      instructorId: 'inst-3',
      candidateIds: ['cand-1', 'cand-2', 'cand-4', 'cand-9', 'cand-12'],
      status: 'Effectuée',
      notes: 'Cours collectif de code — Signalisation',
    },
    {
      id: 'sess-13',
      type: 'Circulation',
      date: '2026-11-15',
      startTime: '10:00',
      durationMinutes: 60,
      instructorId: 'inst-2',
      vehicleId: 'veh-2',
      candidateIds: ['cand-6'],
      status: 'Effectuée',
    },
    {
      id: 'sess-14',
      type: 'Code',
      date: '2026-11-16',
      startTime: '17:00',
      durationMinutes: 120,
      instructorId: 'inst-3',
      candidateIds: ['cand-1', 'cand-2', 'cand-3', 'cand-5', 'cand-9'],
      status: 'Effectuée',
      notes: 'Cours de code — Priorités',
    },
    {
      id: 'sess-15',
      type: 'Circulation',
      date: '2026-11-20',
      startTime: '09:00',
      durationMinutes: 60,
      instructorId: 'inst-1',
      vehicleId: 'veh-1',
      candidateIds: ['cand-12'],
      status: 'Planifiée',
    },
  ];

  const examSessions: ExamSession[] = [
    {
      id: 'exam-1',
      examType: 'Créneau',
      date: '2026-11-17',
      time: '07:30',
      location: "Centre d'examen de Bab Ezzouar",
      entries: [
        { candidateId: 'cand-8', instructorId: 'inst-1', result: 'En attente' },
        { candidateId: 'cand-2', instructorId: 'inst-2', result: 'En attente' },
        { candidateId: 'cand-7', instructorId: 'inst-1', result: 'En attente' },
        { candidateId: 'cand-3', instructorId: 'inst-2', result: 'En attente' },
        { candidateId: 'cand-6', instructorId: 'inst-3', result: 'En attente' },
      ],
    },
    {
      id: 'exam-2',
      examType: 'Circulation',
      date: '2026-11-22',
      time: '08:00',
      location: "Centre d'examen de Bab Ezzouar",
      entries: [
        { candidateId: 'cand-11', instructorId: 'inst-1', result: 'En attente' },
        { candidateId: 'cand-4', instructorId: 'inst-1', result: 'En attente' },
      ],
    },
    {
      id: 'exam-3',
      examType: 'Circulation',
      date: '2026-12-10',
      time: '08:00',
      location: "Centre d'examen de Bab Ezzouar",
      entries: [
        { candidateId: 'cand-1', instructorId: 'inst-1', result: 'En attente' },
        { candidateId: 'cand-10', instructorId: 'inst-2', result: 'En attente' },
      ],
    },
  ];

  const expenses: Expense[] = [
    {
      id: 'exp-1',
      date: '2026-11-15',
      category: 'Carburant',
      description: 'Plein gasoil véhicules école (x3)',
      amount: 6500,
      method: 'Espèces',
    },
    {
      id: 'exp-2',
      date: '2026-11-10',
      category: 'Entretien',
      description: 'Plaquettes de frein Renault Clio 4',
      amount: 4200,
      method: 'Espèces',
    },
    {
      id: 'exp-3',
      date: '2026-11-02',
      category: 'Loyer',
      description: 'Loyer local auto-école — Novembre 2026',
      amount: 35000,
      method: 'Virement',
    },
  ];

  const backups: BackupRecord[] = [
    {
      id: 'bkp-1',
      timestamp: '2026-11-19T08:00:00Z',
      sizeBytes: 299008,
      filename: 'vigo-backup-2026-11-19.json',
      type: 'auto',
      usbSynced: true,
    },
    {
      id: 'bkp-2',
      timestamp: '2026-11-18T08:00:00Z',
      sizeBytes: 294912,
      filename: 'vigo-backup-2026-11-18.json',
      type: 'auto',
      usbSynced: true,
    },
  ];

  return {
    settings,
    candidates,
    payments,
    expenses,
    instructors,
    vehicles,
    sessions,
    examSessions,
    codeTests: [],
    backups,
  };
}
