export const mockPosts = [
  {
    id: 1,
    user: "Мурзик",
    image:
      "https://media.istockphoto.com/id/104355461/ru/%D1%84%D0%BE%D1%82%D0%BE/%D0%B2%D0%B8%D0%B4-%D1%81%D0%BF%D0%B5%D1%80%D0%B5%D0%B4%D0%B8-%D0%B1%D1%80%D0%B8%D1%82%D0%B0%D0%BD%D1%81%D0%BA%D0%B0%D1%8F-%D0%B0%D0%BC%D0%B5%D1%80%D0%B8%D0%BA%D0%B0%D0%BD%D1%81%D0%BA%D0%B0%D1%8F-%D0%BA%D0%BE%D1%80%D0%BE%D1%82%D0%BA%D0%BE%D1%88%D1%91%D1%80%D1%81%D1%82%D0%BD%D0%B0%D1%8F-%D0%BA%D0%BE%D1%88%D0%BA%D0%B0-7-%D0%BC%D0%B5%D1%81%D1%8F%D1%86%D0%B5%D0%B2-%D1%81%D0%B8%D0%B4%D1%8F.jpg?s=612x612&w=0&k=20&c=tHDoLbkg2ESuqR6LiK_-GCPzqdlWaqr64mgTRRwdEz0=",
    caption: "Всем привет, я Мурзик",
    likes: 12,
    comments: [
      {
        id: 1,
        author: "Бобик",
        text: "Привет Мурзик!",
        createdAt: Date.now(),
      },
    ],
  },
  {
    id: 2,
    user: "Бобик",
    image:
      "https://media.istockphoto.com/id/1482199015/ru/%D1%84%D0%BE%D1%82%D0%BE/%D1%81%D1%87%D0%B0%D1%81%D1%82%D0%BB%D0%B8%D0%B2%D1%8B%D0%B9-%D1%89%D0%B5%D0%BD%D0%BE%D0%BA-%D0%B2%D0%B5%D0%BB%D1%8C%D1%88-%D0%BA%D0%BE%D1%80%D0%B3%D0%B8-14-%D0%BD%D0%B5%D0%B4%D0%B5%D0%BB%D1%8C-%D1%81%D0%BE%D0%B1%D0%B0%D0%BA%D0%B0-%D0%BF%D0%BE%D0%B4%D0%BC%D0%B8%D0%B3%D0%B8%D0%B2%D0%B0%D0%B5%D1%82-%D0%B7%D0%B0%D0%B4%D1%8B%D1%85%D0%B0%D0%B5%D1%82%D1%81%D1%8F-%D0%B8-%D1%81%D0%B8%D0%B4%D0%B8%D1%82-%D0%B8%D0%B7%D0%BE%D0%BB%D0%B8%D1%80%D0%BE%D0%B2%D0%B0%D0%BD%D0%BD%D0%BE-%D0%BD%D0%B0.jpg?s=612x612&w=0&k=20&c=oM8l3E4PPUaJbB5xaEOKFvTk8EW0P1uAKCBULHzO0O4=",
    caption: "Всем привет, я Бобик и я собака",
    likes: 8,
    comments: [
      {
        id: 2,
        author: "Мурзик",
        text: "Привет Пёс!",
        createdAt: Date.now(),
      },
    ],
  },
];
