// Builds report/report.pdf. All results come from report/results.json (npm run experiments).
import { readFileSync } from 'node:fs';
import { build, plot, box, arrow, defs, dia, fig, table } from './kit.js';
const R = JSON.parse(readFileSync('report/results.json', 'utf8')), p1 = (v) => `${v >= 0.9999 ? 100 : (v * 100).toFixed(1)}%`, name = (r) => r.name.replace(' (c17)', '').replace(' (15, 11)', '').replace('8-bit adder with carry skip', 'Carry-skip adder').replace('8-bit arithmetic unit', 'Arithmetic unit').replace('Memory error repair', 'Error repair').replace('12-bit equality check', '12-bit equality');
const by = (n) => R.find((r) => r.name.startsWith(n)), eq12 = by('12-bit'), mul = by('8 ×'), skip = by('8-bit adder with'), total = R.reduce((a, r) => a + r.classes, 0), red = R.reduce((a, r) => a + r.redundant, 0);
const flow = `<svg viewBox="0 0 340 372">${defs}
${box(80, 4, 180, 30, 'Take the next fault')}${arrow('M170 34V50')}
${box(80, 52, 180, 32, 'Set the wire', 'to the opposite value')}${arrow('M170 84V100')}
${box(80, 102, 180, 32, 'Set one input so that the', 'difference moves on')}${arrow('M170 134V150')}
${dia(170, 180, 176, 56, 'Difference at', 'an output?')}${arrow('M170 208V228')}<text x="177" y="221">Yes</text>
${arrow('M82 180H50V118H78')}<text x="66" y="174" text-anchor="middle">No</text><text x="6" y="146">undo if</text><text x="6" y="158">stuck</text>
${box(80, 230, 180, 32, 'Save the test, drop all other', 'faults that it finds')}${arrow('M170 262V278')}
${dia(170, 306, 160, 52, 'More faults?')}${arrow('M250 306H310V19H262')}<text x="272" y="300" text-anchor="middle">Yes</text>${arrow('M170 332V346')}<text x="177" y="343">No</text><text x="170" y="362" text-anchor="middle">Remove tests that are not needed</text></svg>`;
const steps = `<svg viewBox="0 0 700 48">${defs}${[['Circuit file', 'gates and wires'], ['Fault list', 'without duplicates'], ['Test search', 'per fault'], ['Smaller', 'test set'], ['Diagnosis', 'table']].map((t, k) => box(5 + k * 142, 3, 116, 42, ...t) + (k ? arrow(`M${5 + k * 142 - 26} 24H${5 + k * 142 - 2}`) : '')).join('')}</svg>`;
const curve = (r, from) => r.random.slice(from).map(([n, v]) => [Math.log10(n), v * 100]);
const figRand = plot({ x: [1.5, 4], y: [0, 100], xs: [2, 3, 4], ys: [0, 25, 50, 75, 100], xl: 'Number of random tests', yl: 'Faults found (%)', lines: [{ name: '8 × 8 multiplier', dots: true, pts: curve(mul, 1) }, { name: '12-bit equality', dots: true, pts: curve(eq12, 1) }], legend: { x: 60, y: 50 } }).replace('>2</text>', '>100</text>').replace('>3</text>', '>1000</text>').replace('>4</text>', '>10 000</text>');
const body = `
<h2>I. Introduction</h2>
<p>One broken gate in a chip can stay unnoticed, because most inputs still give the right answer. Trying every input takes too long for a large circuit. This project has three aims:</p>
<ul><li>find a small set of inputs that shows every possible fault;</li><li>prove which faults can never be seen;</li><li>name the broken gate from the failed tests.</li></ul>
<h2>II. System</h2>
${fig(steps, 'From circuit file to diagnosis.', true)}
<p>The usual fault model is used: one wire is stuck at 0 or stuck at 1 [1]. Faults that always behave the same are counted once. The tool reads the common .bench text format.</p>
<h2>III. Method</h2>
<p>The search follows PODEM [2], which changes only the circuit inputs and goes back when it is stuck. If all choices fail, the fault is proven to be invisible. After each new test, a fast simulation checks 32 tests at once and drops all other faults that are also found.</p>
${fig(flow, 'Test search.')}
<p>For diagnosis, the wrong outputs of every fault are stored. A broken chip is then compared with this table.</p>
<h2>IV. Results</h2>
<h3>A. Generated tests</h3>
${table('Built-In Circuits', ['Circuit', 'Gates', 'Faults', 'Invisible', 'Tests'], R.map((r) => [name(r), r.gates, r.classes, r.redundant, r.tests]))}
<ul><li>Every one of the ${total} faults was either found or proven invisible.</li><li>The ${red} invisible faults were checked by trying all inputs, and none of them changed an output.</li><li>For 60 random circuits, the results also matched a test with all inputs.</li><li>The multiplier took ${mul.ms} ms on a laptop.</li></ul>
<h3>B. Comparison with random tests</h3>
${table('Faults Found by Random Tests', ['Circuit', 'Same number', '1000 tests', '10 000 tests'], R.slice(2).map((r) => [name(r), p1(r.random[0][1]), p1(r.random[4][1]), p1(r.random[6][1])]))}
${fig(figRand, 'Random tests on an easy and a hard circuit.')}
<p>Random tests work well for the multiplier. They fail for the equality check, because two random 12-bit numbers are almost never equal. There, ${eq12.tests} generated tests found all faults, but 10 000 random tests found only ${p1(eq12.random[6][1])}.</p>
<h3>C. Diagnosis</h3>
<p>In every circuit, at least half of the faults were traced to one exact place. For 90% of the faults, at most ${Math.max(...R.map((r) => r.p90))} places remained, out of up to ${Math.max(...R.map((r) => r.places))}.</p>
<h2>V. Interactive Tool</h2>
${fig('<img src="figures/tool.png" alt="">', 'Tool, redrawn in black and white. The dark gate is broken.', true)}
<h2>VI. Limitations</h2>
<ul><li>Only circuits without memory (flip-flops) are supported.</li><li>Only one fault at a time is considered.</li><li>Short circuits between wires and slow gates are not modeled.</li><li>No real chip was tested.</li></ul>
<h2>VII. Conclusion</h2>
<p>Between ${Math.min(...R.map((r) => r.tests))} and ${Math.max(...R.map((r) => r.tests))} tests were enough for each circuit, and every visible fault was found. The next step is to support flip-flops through a scan chain and to try the tests on an FPGA board.</p>`;
await build({ title: 'Automatic Test Generation for Logic Circuits', subtitle: 'Finding and locating stuck gates with few input patterns', body,
  abstract: `This project generates input patterns that show broken gates in logic circuits. It handles stuck-at faults in circuits without memory. In eight circuits with up to ${mul.gates} gates, each of the ${total} faults was found or proven invisible, with at most ${Math.max(...R.map((r) => r.tests))} tests per circuit. For a 12-bit equality check, ${eq12.tests} generated tests found all faults, while 10 000 random tests found ${p1(eq12.random[6][1])}. The failed tests also show where the fault is. No real chip was tested.`,
  terms: 'Automatic test pattern generation, digital circuits, fault diagnosis, fault simulation.',
  refs: ['J. P. Roth, "Diagnosis of automata failures: A calculus and a method," <i>IBM J. Res. Dev.</i>, vol. 10, no. 4, pp. 278–291, Jul. 1966.', 'P. Goel, "An implicit enumeration algorithm to generate tests for combinational logic circuits," <i>IEEE Trans. Comput.</i>, vol. C-30, no. 3, pp. 215–222, Mar. 1981.'] });
