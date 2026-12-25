// Original pixel cuts. Facet rows are drawn once at module load.
const cuts = [
  [
    '       11       ',
    '      1541  5   ',
    '   1 154431     ',
    '  141544321 11  ',
    '  154544321141  ',
    '  154543321531  ',
    '  143543321431  ',
    '  143543321321  ',
    '  123443321321  ',
    '  112443221211  ',
    '  167233216761  ',
    '   1672216761   ',
    '  11677677611   ',
    '    1167611     ',
    '      171       ',
    '       1        ',
  ],
  [
    '       77       ',
    '   7  7667  7   ',
    '  76 761167 67  ',
    '  717114411717  ',
    '  171453332171  ',
    '  714532223217  ',
    '  713216612317  ',
    ' 67132177123176 ',
    ' 67132177123176 ',
    '  712216612417  ',
    '  712322234417  ',
    '  171233342171  ',
    '  717112211717  ',
    '  76 761167 67  ',
    '   7  7667  7   ',
    '       77       ',
  ],
]
const icons = cuts.map((rows, i) => {
  const palette = [
    '',
    '#151425',
    ...(i ? ['#561550', '#b22f76', '#fa568c', '#fff5ca'] : ['#175669', '#178987', '#4cecca', '#effff1']),
    '#9c603b',
    '#ffcf7b',
  ]
  const paths = palette
    .map((c, k) => {
      let d = ''
      rows.forEach((r, y) =>
        Array.from(r).forEach((p, x) => {
          if (p === String(k)) d += 'M' + x + ' ' + y + 'h1v1h-1z'
        }),
      )
      return d ? '<path fill="' + c + '" d="' + d + '"/>' : ''
    })
    .join('')
  return (
    '<svg aria-hidden="true" width="24" height="24" style="vertical-align:middle" shape-rendering="crispEdges" viewBox="0 0 16 16">' +
    paths +
    '</svg>'
  )
})
export const crystal = (i: number) => icons[i - 16]
