const sourceVersion = 'fea610b';
const sourceUrl = 'https://github.com/viz963-1216/Kareocar/blob/fea610b51aefb9af391fac84b915e417f7e5e71f/CONTEXT.md#預約與排車';

const guides = [
  {
    title: '預約與服務對象',
    text: '需求者可以替自己或家人提出預約。每筆預約對應一位服務對象，可選單程或來回。',
    keywords: '預約 服務對象 家人 載送 單程 來回'
  },
  {
    title: '需求池接案',
    text: '經審核的接送機構可以從需求池承接一筆預約，再安排接送。已承接且尚未排車的預約可退回需求池。',
    keywords: '需求池 接案 承接 退回'
  },
  {
    title: '來回預約的去程與回程',
    text: '來回預約分成去程和回程。調度可分別排車，兩段可安排不同行程。',
    keywords: '來回預約 去程 回程 排車'
  },
  {
    title: '排車與共乘',
    text: '排車會把預約的去程或回程安排進行程，並指派司機與車輛。共乘須取得需求者同意，並符合所在縣市的共乘規則。',
    keywords: '排車 派車 司機 車輛 共乘'
  }
];

export function renderOperationsGuide(query, results) {
  const terms = query.normalize('NFKC').trim().toLowerCase().split(/\s+/).filter(Boolean);
  const matches = guides.filter(guide => {
    const searchable = `${guide.title} ${guide.text} ${guide.keywords}`.toLowerCase();
    return terms.every(term => searchable.includes(term));
  });
  results.innerHTML = '';
  if (!matches.length) {
    results.textContent = '找不到符合的作業指引，請試試較短的關鍵字。';
    return;
  }
  for (const guide of matches) {
    const article = document.createElement('article');
    article.className = 'list-item';
    const title = document.createElement('h4');
    title.textContent = guide.title;
    const description = document.createElement('p');
    description.textContent = guide.text;
    const source = document.createElement('a');
    source.href = sourceUrl;
    source.target = '_blank';
    source.rel = 'noopener';
    source.textContent = `Kareocar 作業規則（${sourceVersion}）`;
    article.append(title, description, source);
    results.appendChild(article);
  }
}
