const sourceVersion = 'de7c0ba';
const sourceUrl = 'https://github.com/viz963-1216/Kareocar/blob/de7c0ba3c4fe97012f853543318e53e5f3f1de36/CONTEXT.md#預約與排車';

const guides = [
  {
    title: '預約與服務對象',
    text: '需求者可以替自己或家人提出預約。每筆預約對應一位服務對象，可選單程或來回。',
    keywords: '預約 服務對象 家人 載送 單程 來回'
  },
  {
    title: '需求池接案',
    text: '經審核的接送機構可以從需求池承接一筆預約。已退回需求池的去程或回程，也可由協力機構承接。',
    keywords: '需求池 接案 承接 協力機構'
  },
  {
    title: '來回預約與分段載送',
    text: '需求者同意分段載送後，承接機構可將去程或回程退回需求池，讓其他接送機構接下該段。未同意時，由承接機構負責兩段。',
    keywords: '來回 去程 回程 分段 退回 同意'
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
