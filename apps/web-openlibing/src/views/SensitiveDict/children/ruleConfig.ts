export const RuleNodes = [
  {
    label: 'cve.type',
    showIcon: true,
    children: [],
  },
];

export const RuleConfigNodes = [
  {
    label: 'cve.type',
    showIcon: true,
    children: [],
  },
  {
    label: 'cve.status',
    showIcon: true,
    children: [
      {
        label: 'ruleConfigure.Used',
        count: 0,
        nodeValue: 'enableCount',
        disabled: false,
      },
      {
        label: 'ruleConfigure.noUsed',
        count: 0,
        nodeValue: 'notEnabled',
        disabled: false,
      },
    ],
  },
];
