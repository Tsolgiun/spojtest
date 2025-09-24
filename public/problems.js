(function attachProblems(global) {
  const sections = {
    text: (title, body) => ({ type: 'text', title, body }),
    sample: (title, sample) => ({ type: 'sample', title, sample }),
    list: (title, items) => ({ type: 'list', title, items }),
  };

  function defineProblem({
    id,
    name,
    difficulty = 'easy',
    sections = [],
    timeLimit = '2с',
    memoryLimit = '256 МБ',
    template,
    tests,
  }) {
    return {
      id,
      title: `${id} - ${name}`,
      difficulty,
      timeLimit,
      memoryLimit,
      sections,
      template,
      tests,
    };
  }

  const PROBLEMS = [
    defineProblem({
      id: 'RGB7001',
      name: '2 тооны нийлбэр',
      sections: [
        sections.text('Даалгавар', 'Өгөгдсөн хоёр бүхэл тооны нийлбэрийг ол.'),
        sections.text('Оролт', '2 бүхэл тоог зайгаар тусгаарлан нэг мөрөнд өгнө.'),
        sections.text('Гаралт', 'Хоёр тооны нийлбэрийг хэвлэнэ.'),
        sections.sample('Жишээ', { input: '12 23', output: '35' }),
        sections.list('Хязгаарлалтууд', ['-10^9 ≤ a, b ≤ 10^9']),
      ],
      template: `#include <stdio.h>\n\nint main(void) {\n    long long a, b;\n    if (scanf("%lld %lld", &a, &b) != 2) {\n        return 0;\n    }\n    printf("%lld\\n", a + b);\n    return 0;\n}\n`,
      tests: [
        { name: 'Жишээ', input: '12 23', expected: '35' },
        { name: 'Тэг утгууд', input: '0 0', expected: '0' },
        { name: 'Сөрөг ба эерэг', input: '-5 17', expected: '12' },
      ],
    }),
    defineProblem({
      id: 'RGB7002',
      name: 'Гурвалжин',
      sections: [
        sections.text('Даалгавар', 'Гурвалжны гурван талаас периметрийг бод.'),
        sections.text('Оролт', 'Гурвалжны гурван талыг бүхэл тоогоор нэг мөрөнд өгнө.'),
        sections.text('Гаралт', 'Тал бүрийн нийлбэр буюу периметрийг хэвлэнэ.'),
        sections.sample('Жишээ', { input: '3 4 5', output: '12' }),
        sections.list('Хязгаарлалтууд', ['1 ≤ a, b, c ≤ 10^9']),
      ],
      template: `#include <stdio.h>\n\nint main(void) {\n    long long a, b, c;\n    if (scanf("%lld %lld %lld", &a, &b, &c) != 3) {\n        return 0;\n    }\n    printf("%lld\\n", a + b + c);\n    return 0;\n}\n`,
      tests: [
        { name: 'Жишээ', input: '3 4 5', expected: '12' },
        { name: 'Бүх тал тэнцүү', input: '7 7 7', expected: '21' },
        { name: 'Төрөлхөгч', input: '5 8 10', expected: '23' },
      ],
    }),
    defineProblem({
      id: 'RGB7003',
      name: 'Тэгш өнцөгт',
      sections: [
        sections.text('Даалгавар', 'Тэгш өнцөгтийн талбай болон периметрийг ол.'),
        sections.text('Оролт', 'Тэгш өнцөгтийн урт ба өргөнийг бүхэл тооноос бүрдсэн нэг мөрөнд өгнө.'),
        sections.text('Гаралт', 'Талбай болон периметрийг зайгаар тусгаарлан хэвлэнэ.'),
        sections.sample('Жишээ', { input: '6 4', output: '24 20' }),
        sections.list('Хязгаарлалтууд', ['1 ≤ a, b ≤ 10^9']),
      ],
      template: `#include <stdio.h>\n\nint main(void) {\n    long long a, b;\n    if (scanf("%lld %lld", &a, &b) != 2) {\n        return 0;\n    }\n    long long area = a * b;\n    long long perimeter = 2 * (a + b);\n    printf("%lld %lld\\n", area, perimeter);\n    return 0;\n}\n`,
      tests: [
        { name: 'Жишээ', input: '6 4', expected: '24 20' },
        { name: 'Квадрат', input: '5 5', expected: '25 20' },
        { name: 'Том талууд', input: '12 8', expected: '96 40' },
      ],
    }),
    defineProblem({
      id: 'RGB7004',
      name: 'Куб',
      sections: [
        sections.text('Даалгавар', 'Кубын тал өгөгдвөл эзэлхүүн болон гүйцэд гадаргуугийн талбайг бод.'),
        sections.text('Оролт', 'Кубын талыг бүхэл тооноос бүрдсэн нэг мөрөнд өгнө.'),
        sections.text('Гаралт', 'Эзэлхүүн болон гүйцэд гадаргуугийн талбайг зайгаар тусгаарлан хэвлэнэ.'),
        sections.sample('Жишээ', { input: '5', output: '125 150' }),
        sections.list('Хязгаарлалтууд', ['1 ≤ a ≤ 10^4']),
      ],
      template: `#include <stdio.h>\n\nint main(void) {\n    long long a;\n    if (scanf("%lld", &a) != 1) {\n        return 0;\n    }\n    long long volume = a * a * a;\n    long long surface = 6 * a * a;\n    printf("%lld %lld\\n", volume, surface);\n    return 0;\n}\n`,
      tests: [
        { name: 'Жишээ', input: '5', expected: '125 150' },
        { name: 'Нэгж тал', input: '1', expected: '1 6' },
        { name: 'Арав', input: '10', expected: '1000 600' },
      ],
    }),
    defineProblem({
      id: 'RGB7005',
      name: 'Функц 1',
      sections: [
        sections.text('Даалгавар', 'y = 3x - 5 функцийн утгыг бод.'),
        sections.text('Оролт', 'x бүхэл тоог нэг мөрөнд өгнө.'),
        sections.text('Гаралт', 'y-ийн утгыг хэвлэнэ.'),
        sections.sample('Жишээ', { input: '1', output: '-2' }),
        sections.list('Хязгаарлалтууд', ['-10^9 ≤ x ≤ 10^9']),
      ],
      timeLimit: '1с',
      template: `#include <stdio.h>\n\nint main(void) {\n    long long x;\n    if (scanf("%lld", &x) != 1) {\n        return 0;\n    }\n    long long y = 3 * x - 5;\n    printf("%lld\\n", y);\n    return 0;\n}\n`,
      tests: [
        { name: 'Жишээ', input: '1', expected: '-2' },
        { name: 'Сөрөг x', input: '-3', expected: '-14' },
        { name: 'Том x', input: '100', expected: '295' },
      ],
    }),
  ];

  global.PROBLEMS = PROBLEMS;
})(window);
