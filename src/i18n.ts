export type Lang = 'fr' | 'ar';

export const TRANSLATIONS = {
  fr: {
    home: 'Accueil',
    greeting: 'Bonjour, Administrateur',
    settings: 'Paramètres',
    admin: 'Administrateur',
    candidates: 'Candidats',
    exams: 'Examens',
    planning: 'Planning',
    accounting: 'Comptabilité',
    instructors: 'Moniteurs',
    vehicles: 'Véhicules',
    codeTest: 'Test Code de la Route',
    inTrainingSuffix: 'en formation',
    thisWeekSuffix: 'cette semaine',
    todaySessionsSuffix: "séance(s) aujourd'hui",
    todaySuffix: "aujourd'hui",
    activeSuffix: 'actif(s)',
    inServiceSuffix: 'en service',
    testsThisMonthSuffix: 'test(s) ce mois',
    searchPlaceholder: 'Rechercher un candidat : nom, n° de dossier, téléphone...',
    enrollCandidate: 'Inscrire un candidat',
    collectPayment: 'Encaisser un paiement',
    scheduleSession: 'Programmer une séance',
    newExamSession: "Nouvelle session d'examen",
    enterResults: 'Saisir des résultats',
    addExpense: 'Ajouter une dépense',
    printDocument: 'Imprimer un document',
    backupNow: 'Sauvegarder maintenant',
    examsThisWeek: 'Examens de cette semaine',
    newSessionShort: 'Nouvelle session',
    todayLessons: "Cours et séances d'aujourd'hui",
    dateCol: 'Date',
    testCol: 'Épreuve',
    candidatesCol: 'Candidats',
    statusCol: 'Statut',
    resultsPending: 'Résultats à saisir',
    completed: 'Terminé',
    kpiInTraining: 'Candidats en formation',
    kpiTodayCash: "Encaissé aujourd'hui",
    kpiRemaining: 'Reste à recouvrir',
    kpiPermits2026: 'Permis obtenus en 2026',
    examDot: 'Examen',
    sessionsDot: 'Séances',
    todayBtn: "Aujourd'hui",
    vehicleAlerts: 'Alertes véhicules',
    expiredSince: 'Expiré depuis le',
    expiresIn: 'Expire dans',
    daysUnit: 'jour(s)',
    back: 'Retour',
    print: 'Imprimer',
    edit: 'Modifier',
    delete: 'Supprimer',
    save: 'Enregistrer',
    cancel: 'Annuler',
    close: 'Fermer',
    collect: 'Encaisser',
    fullFile: 'Fiche complète',
    eligible: 'Éligible',
    notEligible: 'Non éligible',
    admitted: 'Admis',
    adjourned: 'Ajourné',
    absent: 'Absent',
    pending: 'En attente',
    allInstructors: 'Tous les moniteurs',
    noData: 'Aucune donnée disponible',
    backupSuccess: 'Sauvegarde enregistrée et téléchargée.',
  },
  ar: {
    home: 'الرئيسية',
    greeting: 'مرحباً، Administrateur',
    settings: 'الإعدادات',
    admin: 'المسير',
    candidates: 'المترشحون',
    exams: 'الامتحانات',
    planning: 'جدول الحصص',
    accounting: 'المحاسبة',
    instructors: 'المدربون',
    vehicles: 'المركبات',
    codeTest: 'اختبار قانون المرور',
    inTrainingSuffix: 'قيد التكوين',
    thisWeekSuffix: 'هذا الأسبوع',
    todaySessionsSuffix: 'حصة اليوم',
    todaySuffix: 'اليوم',
    activeSuffix: 'نشط',
    inServiceSuffix: 'في الخدمة',
    testsThisMonthSuffix: 'اختبار هذا الشهر',
    searchPlaceholder: 'البحث عن مترشح: الاسم، رقم الملف، الهاتف...',
    enrollCandidate: 'تسجيل مترشح',
    collectPayment: 'تحصيل دفعة',
    scheduleSession: 'برمجة حصة',
    newExamSession: 'دورة امتحان جديدة',
    enterResults: 'إدخال النتائج',
    addExpense: 'إضافة مصروف',
    printDocument: 'طباعة وثيقة',
    backupNow: 'نسخ احتياطي الآن',
    examsThisWeek: 'امتحانات هذا الأسبوع',
    newSessionShort: 'دورة جديدة',
    todayLessons: 'دروس وحصص اليوم',
    dateCol: 'التاريخ',
    testCol: 'الاختبار',
    candidatesCol: 'المترشحون',
    statusCol: 'الحالة',
    resultsPending: 'نتائج قيد الإدخال',
    completed: 'مكتمل',
    kpiInTraining: 'مترشحون قيد التكوين',
    kpiTodayCash: 'المحصل اليوم',
    kpiRemaining: 'المتبقي للتحصيل',
    kpiPermits2026: 'رخص محصلة في 2026',
    examDot: 'امتحان',
    sessionsDot: 'حصص',
    todayBtn: 'اليوم',
    vehicleAlerts: 'تنبيهات المركبات',
    expiredSince: 'منتهي الصلاحية منذ',
    expiresIn: 'ينتهي خلال',
    daysUnit: 'يوم',
    back: 'رجوع',
    print: 'طباعة',
    edit: 'تعديل',
    delete: 'حذف',
    save: 'حفظ',
    cancel: 'إلغاء',
    close: 'إغلاق',
    collect: 'تحصيل',
    fullFile: 'الملف الكامل',
    eligible: 'مؤهل',
    notEligible: 'غير مؤهل',
    admitted: 'ناجح',
    adjourned: 'مؤجل',
    absent: 'غائب',
    pending: 'قيد الانتظار',
    allInstructors: 'كل المدربين',
    noData: 'لا توجد بيانات',
    backupSuccess: 'تم حفظ وتنزيل النسخة الاحتياطية بنجاح.',
  },
} as const;

export const MONTHS_FR = [
  'Janvier',
  'Février',
  'Mars',
  'Avril',
  'Mai',
  'Juin',
  'Juillet',
  'Août',
  'Septembre',
  'Octobre',
  'Novembre',
  'Décembre',
];

export const MONTHS_AR = [
  'جانفي',
  'فيفري',
  'مارس',
  'أفريل',
  'ماي',
  'جوان',
  'جويلية',
  'أوت',
  'سبتمبر',
  'أكتوبر',
  'نوفمبر',
  'ديسمبر',
];

export const DAYS_FR_SHORT = ['Dim.', 'Lun.', 'Mar.', 'Mer.', 'Jeu.', 'Ven.', 'Sam.'];
export const DAYS_AR_SHORT = ['أحد', 'إثنين', 'ثلاثاء', 'أربعاء', 'خميس', 'جمعة', 'سبت'];
export const DAYS_FR_LONG = [
  'dimanche',
  'lundi',
  'mardi',
  'mercredi',
  'jeudi',
  'vendredi',
  'samedi',
];
export const DAYS_AR_LONG = [
  'الأحد',
  'الإثنين',
  'الثلاثاء',
  'الأربعاء',
  'الخميس',
  'الجمعة',
  'السبت',
];

export function translateExamType(type: string, lang: Lang): string {
  if (lang === 'fr') return type;
  if (type === 'Code') return 'قانون المرور';
  if (type === 'Créneau') return 'المناورة';
  if (type === 'Circulation') return 'السياقة';
  return type;
}

export function translateAlertLabel(label: string, lang: Lang): string {
  if (lang === 'fr') return label;
  if (label === 'Assurance') return 'التأمين';
  if (label === 'Contrôle technique') return 'المراقبة التقنية';
  if (label === 'Prochaine vidange') return 'تغيير الزيت القادم';
  return label;
}

export function formatLongDate(isoDate: string, lang: Lang): string {
  const d = new Date(`${isoDate}T00:00:00`);
  if (Number.isNaN(d.getTime())) return isoDate;
  const day = d.getDate();
  const monthIdx = d.getMonth();
  const year = d.getFullYear();
  const dow = d.getDay();
  if (lang === 'ar') {
    return `${DAYS_AR_LONG[dow]} ${day} ${MONTHS_AR[monthIdx]} ${year}`;
  }
  return `${DAYS_FR_LONG[dow]} ${day} ${MONTHS_FR[monthIdx].toLowerCase()} ${year}`;
}
