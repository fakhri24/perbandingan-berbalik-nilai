/**
 * @typedef {{ key: string, label: string, isCorrect: boolean }} ChoiceOption
 * @typedef {{ title: string, explanation: string, math: string }} SolutionStep
 * @typedef {{
 *   id: number,
 *   text: string,
 *   options: readonly ChoiceOption[],
 *   steps: readonly SolutionStep[],
 *   finalAnswerKey: string,
 *   finalAnswerLabel: string
 * }} PracticeQuestion
 */

/** @type {readonly ChoiceOption[]} */
export const EXAMPLE_OPTIONS = Object.freeze([
  { key: "EE", label: "30 menit", isCorrect: false },
  { key: "FF", label: "35 menit", isCorrect: false },
  { key: "GG", label: "40 menit", isCorrect: true },
  { key: "HH", label: "45 menit", isCorrect: false },
  { key: "II", label: "50 menit", isCorrect: false },
]);

/** @type {readonly PracticeQuestion[]} */
export const PRACTICE_QUESTIONS = Object.freeze([
  {
    id: 9,
    text: "Jika seluruh ternak dilepas bersamaan untuk makan, rumput akan habis dalam waktu ....",
    options: [
      { key: "RRRR", label: "14/13 jam", isCorrect: false },
      { key: "SSSS", label: "13/12 jam", isCorrect: false },
      { key: "TTTT", label: "1 jam", isCorrect: false },
      { key: "UUUU", label: "12/13 jam", isCorrect: true },
      { key: "VVVV", label: "13/14 jam", isCorrect: false },
    ],
    steps: [
      {
        title: "Langkah 1: Menentukan laju makan masing-masing ternak per jam",
        explanation: "Setiap ternak menghabiskan bagian padang rumput dalam 1 jam sebesar:",
        math: "$$v_{\\text{sapi}} = \\frac{1}{2}, \\quad v_{\\text{kerbau}} = \\frac{1}{3}, \\quad v_{\\text{kambing}} = \\frac{1}{4}$$",
      },
      {
        title: "Langkah 2: Menjumlahkan laju gabungan seluruh ternak",
        explanation: "Samakan penyebut dengan KPK(2, 3, 4) = 12:",
        math: "$$\\begin{aligned} v_{\\text{total}} &= \\frac{1}{2} + \\frac{1}{3} + \\frac{1}{4} \\\\ &= \\frac{6 + 4 + 3}{12} \\\\ &= \\frac{13}{12}\\text{ bagian/jam} \\end{aligned}$$",
      },
      {
        title: "Langkah 3: Menghitung waktu penyelesaian seluruh padang",
        explanation: "Waktu untuk 1 padang penuh adalah kebalikan dari laju total:",
        math: "$$\\begin{aligned} t &= \\frac{1}{v_{\\text{total}}} \\\\ &= \\frac{1}{13/12} \\\\ &= \\boxed{\\frac{12}{13}\\text{ jam}} \\end{aligned}$$",
      },
    ],
    finalAnswerKey: "UUUU",
    finalAnswerLabel: "12/13 jam",
  },
  {
    id: 10,
    text: "Pak Burhan melepaskan kambing terlebih dahulu. Setelah setengah bagian padang rumput dimakan kambing, sapi dan kerbau dilepas bersamaan untuk menghabiskan sisa rumput, sedangkan kambing dimasukkan kembali ke kandang. Total waktu dari awal hingga rumput habis adalah ....",
    options: [
      { key: "WWWW", label: "2 jam", isCorrect: false },
      { key: "XXXX", label: "2 jam 24 menit", isCorrect: false },
      { key: "YYYY", label: "2 jam 36 menit", isCorrect: true },
      { key: "ZZZZ", label: "2 jam 40 menit", isCorrect: false },
      { key: "AAAAA", label: "2 jam 48 menit", isCorrect: false },
    ],
    steps: [
      {
        title: "Langkah 1: Menghitung waktu tahap pertama (kambing)",
        explanation: "Kambing memakan 1/2 bagian dengan laju 1/4 bagian/jam:",
        math: "$$\\begin{aligned} t_1 &= \\frac{1/2}{1/4} \\\\ &= \\frac{1}{2} \\times 4 \\\\ &= 2\\text{ jam} \\end{aligned}$$",
      },
      {
        title: "Langkah 2: Menghitung waktu tahap kedua (sapi & kerbau)",
        explanation:
          "Sisa rumput 1/2 bagian dimakan dengan laju gabungan 1/2 + 1/3 = 5/6 bagian/jam:",
        math: "$$\\begin{aligned} t_2 &= \\frac{1/2}{5/6} \\\\ &= \\frac{1}{2} \\times \\frac{6}{5} \\\\ &= \\frac{3}{5}\\text{ jam} = 36\\text{ menit} \\end{aligned}$$",
      },
      {
        title: "Langkah 3: Menjumlahkan total waktu kedua tahap",
        explanation: "Gabungkan durasi tahap pertama dan tahap kedua:",
        math: "$$\\begin{aligned} t_{\\text{total}} &= t_1 + t_2 \\\\ &= 2\\text{ jam} + 36\\text{ menit} \\\\ &= \\boxed{2\\text{ jam } 36\\text{ menit}} \\end{aligned}$$",
      },
    ],
    finalAnswerKey: "YYYY",
    finalAnswerLabel: "2 jam 36 menit",
  },
  {
    id: 11,
    text: "Bagian padang rumput yang tersisa jika sapi, kerbau, dan kambing makan bersamaan selama 20 menit adalah ....",
    options: [
      { key: "BBBBB", label: "23/36 bagian", isCorrect: true },
      { key: "CCCCC", label: "2/3 bagian", isCorrect: false },
      { key: "DDDDD", label: "25/36 bagian", isCorrect: false },
      { key: "EEEEE", label: "13/36 bagian", isCorrect: false },
      { key: "FFFFF", label: "3/4 bagian", isCorrect: false },
    ],
    steps: [
      {
        title: "Langkah 1: Mengubah durasi 20 menit ke satuan jam",
        explanation: "Karena laju memakai satuan jam, konversi 20 menit terlebih dahulu:",
        math: "$$t = \\frac{20}{60}\\text{ jam} = \\frac{1}{3}\\text{ jam}$$",
      },
      {
        title: "Langkah 2: Menghitung bagian rumput yang sudah termakan",
        explanation: "Kalikan laju gabungan (13/12 bagian/jam) dengan durasi 1/3 jam:",
        math: "$$\\begin{aligned} W_{\\text{termakan}} &= \\frac{13}{12} \\times \\frac{1}{3} \\\\ &= \\frac{13}{36}\\text{ bagian} \\end{aligned}$$",
      },
      {
        title: "Langkah 3: Menghitung sisa padang rumput",
        explanation: "Kurangkan 1 padang utuh dengan bagian yang sudah termakan:",
        math: "$$\\begin{aligned} W_{\\text{sisa}} &= 1 - \\frac{13}{36} \\\\ &= \\frac{36 - 13}{36} \\\\ &= \\boxed{\\frac{23}{36}\\text{ bagian}} \\end{aligned}$$",
      },
    ],
    finalAnswerKey: "BBBBB",
    finalAnswerLabel: "23/36 bagian",
  },
  {
    id: 12,
    text: "Pak Burhan menjual kerbaunya dan menggantinya dengan satu ekor kambing. Kecepatan makan kambing baru sama dengan kambing sebelumnya. Jika seluruh ternak dilepas bersamaan, rumput akan habis dalam waktu ....",
    options: [
      { key: "GGGGG", label: "30 menit", isCorrect: false },
      { key: "HHHHH", label: "45 menit", isCorrect: false },
      { key: "IIIII", label: "1 jam", isCorrect: true },
      { key: "JJJJJ", label: "1 jam 15 menit", isCorrect: false },
      { key: "KKKKK", label: "1 jam 30 menit", isCorrect: false },
    ],
    steps: [
      {
        title: "Langkah 1: Menentukan komposisi ternak baru",
        explanation: "Ternak kini terdiri dari 1 sapi dan 2 kambing dengan laju sama:",
        math: "$$v_{\\text{sapi}} = \\frac{1}{2}, \\quad v_{\\text{kambing}_1} = \\frac{1}{4}, \\quad v_{\\text{kambing}_2} = \\frac{1}{4}$$",
      },
      {
        title: "Langkah 2: Menghitung laju gabungan baru",
        explanation: "Jumlahkan ketiga laju makan tersebut:",
        math: "$$\\begin{aligned} v_{\\text{baru}} &= \\frac{1}{2} + \\frac{1}{4} + \\frac{1}{4} \\\\ &= \\frac{1}{2} + \\frac{1}{2} \\\\ &= 1\\text{ bagian/jam} \\end{aligned}$$",
      },
      {
        title: "Langkah 3: Menentukan waktu penyelesaian",
        explanation: "Dengan laju 1 bagian per jam, 1 padang penuh habis dalam:",
        math: "$$\\begin{aligned} t &= \\frac{1}{v_{\\text{baru}}} \\\\ &= \\frac{1}{1} \\\\ &= \\boxed{1\\text{ jam}} \\end{aligned}$$",
      },
    ],
    finalAnswerKey: "IIIII",
    finalAnswerLabel: "1 jam",
  },
]);

/**
 * Menghitung jumlah soal terjawab, jumlah benar, dan persentase skor latihan.
 * @param {Readonly<Record<number, string>>} userAnswers
 * @param {readonly PracticeQuestion[]} [questions]
 * @returns {{ answeredCount: number, correctCount: number, totalCount: number, percent: number }}
 */
export function evaluatePracticeScore(userAnswers, questions = PRACTICE_QUESTIONS) {
  let answeredCount = 0;
  let correctCount = 0;
  for (const question of questions) {
    const chosen = userAnswers[question.id];
    if (typeof chosen === "string" && chosen.length > 0) {
      answeredCount += 1;
      if (chosen === question.finalAnswerKey) {
        correctCount += 1;
      }
    }
  }
  const totalCount = questions.length;
  const percent = totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;
  return { answeredCount, correctCount, totalCount, percent };
}
