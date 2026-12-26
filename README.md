# Logic tester

Finds a small set of input patterns that shows every broken gate in a logic circuit, and names the likely fault.

![Tool](report/figures/tool.png)

## Features

- Stuck-at fault list, PODEM test search and 32-bit parallel fault simulation
- Proof that a fault can never be seen
- Diagnosis: failed tests point to the broken gate
- Eight built-in circuits, or your own `.bench` file

## Results

| Circuit | Gates | Tests | Visible faults found |
|---|---|---|---|
| 8-bit arithmetic unit | 118 | 20 | 100 % |
| 12-bit equality check | 24 | 25 | 100 % (10 000 random tests: 96 %) |
| 8 × 8 multiplier | 336 | 32 | 100 % |

Method and limits: [report](report/report.pdf).

## Run it

Needs Node.js 22 or newer. There are no packages to install.

```
npm start              # http://127.0.0.1:4380
npm test
npm run experiments
```

Only circuits without flip-flops are supported.

Developed with AI assistance (Claude).
