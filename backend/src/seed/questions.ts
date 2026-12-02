import { categories, difficulties, type Category, type Difficulty } from '../models/index.js';

type Fact = readonly [term: string, definition: string, scenario: string];
const facts: Record<Category, readonly Fact[]> = {
  'Programming': [
    ['variable','a named storage location whose value can be used or changed','a function needs to retain a value between operations'],
    ['function','a reusable block of code that can accept inputs and return a result','the same calculation is needed in several parts of a program'],
    ['array','an ordered collection of values accessed by position','a program must keep a sequence of scores in their original order'],
    ['loop','a control structure that repeats instructions while a condition holds','a task must process every item in a collection'],
    ['recursion','a technique where a function solves a problem by calling itself on a smaller case','a tree-shaped structure must be traversed using its nested branches'],
    ['exception','an object or signal representing an error condition during execution','a file may be missing and the application must recover gracefully'],
    ['class','a blueprint that groups data and behavior for creating objects','many entities share the same fields and operations'],
    ['interface','a contract that specifies which operations a type must provide','different implementations need to be used through the same expected methods'],
    ['hash map','a collection that retrieves values using keys rather than numeric positions','frequent lookups by a unique username should avoid scanning a list'],
    ['unit test','a focused automated check of one small program behavior','a developer wants quick feedback that a calculation handles edge cases']
  ],
  'Web Development': [
    ['HTML','the markup language that gives web content structure and meaning','a page needs semantic headings, links, forms, and sections'],
    ['CSS','the stylesheet language that controls visual presentation and layout','a page must adapt its spacing and columns to screen size'],
    ['DOM','the browser object tree representing a document and its elements','a script needs to find and update a rendered element'],
    ['HTTP','the stateless request-response protocol used to transfer web resources','a browser needs to request a document from a web server'],
    ['REST API','an interface that exposes resources through consistent HTTP methods and URLs','a client needs to create, read, update, and remove server-side records'],
    ['responsive design','an approach that adapts layout and controls to different viewport sizes','one application must remain usable on phones, tablets, and desktops'],
    ['CORS','a browser security mechanism that controls cross-origin requests','a frontend hosted on a different origin must be explicitly permitted to call an API'],
    ['server-side rendering','the process of producing page markup on the server before sending it to a browser','initial content should be available before client-side JavaScript runs'],
    ['content security policy','a browser policy that restricts which sources may load scripts and other resources','a site wants to reduce the impact of injected scripts'],
    ['WebSocket','a protocol that provides a persistent, bidirectional connection between client and server','a live match needs instant updates without repeated polling']
  ],
  'Cybersecurity': [
    ['multi-factor authentication','requiring two or more independent proofs of identity','a stolen password alone should not grant account access'],
    ['least privilege','granting each identity only the permissions needed for its task','a service account only needs to read a specific collection'],
    ['salted password hashing','one-way password derivation combined with a unique random salt','a database leak should not reveal reusable plaintext passwords'],
    ['phishing','a deceptive message designed to trick a person into revealing data or taking an unsafe action','an email imitates a trusted service and pressures a user to sign in'],
    ['encryption at rest','transforming stored data so it is unreadable without the required key','a lost storage device should not expose its saved records'],
    ['input validation','checking data against expected format and rules before processing it','an API must reject malformed identifiers before database queries'],
    ['security patching','applying vendor fixes that address known software vulnerabilities','a supported server has an available fix for a publicly documented flaw'],
    ['threat modeling','systematically identifying assets, threats, and mitigations during design','a team wants to prioritize controls before launching a feature'],
    ['immutable audit log','a tamper-resistant record that captures who performed security-relevant actions','investigators need trustworthy evidence of administrative changes'],
    ['defense in depth','using multiple complementary safeguards so one failure is not sufficient','a system combines access control, monitoring, and protected backups']
  ],
  'Database Management': [
    ['primary key','a column or field that uniquely identifies each record','every customer row needs a stable unique identifier'],
    ['foreign key','a constraint that references a key in another table to preserve relationships','each order must refer to an existing customer'],
    ['index','an auxiliary data structure that can speed up selected lookups','a frequently filtered column is slowing down read queries'],
    ['normalization','organizing relational data to reduce duplication and update anomalies','customer details should not be copied into every order row'],
    ['transaction','a group of database operations treated as one logical unit','a transfer must debit one account and credit another together'],
    ['ACID atomicity','the guarantee that a transaction fully happens or has no effect','a failed multi-step update must not leave only its first change saved'],
    ['compound index','an index containing multiple fields in a chosen field order','queries commonly filter by status and then sort by creation time'],
    ['optimistic concurrency','detecting conflicting writes at update time rather than locking early','two editors may change the same document and lost updates must be detected'],
    ['replication','maintaining copies of data across database nodes','a service needs availability if one database node fails'],
    ['aggregation pipeline','a sequence of database stages that filters and transforms documents','a report groups quiz results by category and calculates an average']
  ],
  'General Knowledge': [
    ['Pacific Ocean','the largest ocean on Earth by surface area','a map question asks which ocean spans the greatest area'],
    ['Jupiter','the largest planet in the Solar System','an astronomy quiz asks which planet has the greatest diameter'],
    ['photosynthesis','the process plants use to convert light energy into chemical energy','a biology lesson asks how plants build sugars using sunlight'],
    ['carbon dioxide','the gas with chemical formula CO₂','a chemistry question asks which molecule has one carbon and two oxygen atoms'],
    ['Tokyo','the capital city of Japan','a geography quiz asks for Japan’s seat of government'],
    ['Isaac Newton','the scientist associated with the laws of motion and universal gravitation','a history of science question asks who formulated the classical laws of motion'],
    ['Au','the chemical symbol for gold','a periodic-table question asks which element uses the symbol Au'],
    ['equator','the imaginary line at zero degrees latitude','a globe question asks for the reference circle dividing Northern and Southern Hemispheres'],
    ['William Shakespeare','the English playwright who wrote Hamlet','a literature question asks who authored the tragedy Hamlet'],
    ['evaporation','the change of a liquid into a gas at its surface','a water-cycle question asks how liquid water becomes vapor']
  ],
  'Aptitude and Reasoning': [
    ['ratio','a comparison of two quantities by division','a recipe scales ingredients while preserving their relative amounts'],
    ['mean','the arithmetic average found by dividing a total by the number of values','a set of measurements needs one central value sensitive to every observation'],
    ['prime number','a whole number greater than one with exactly two positive divisors','a number theory problem asks which integer has no factors except one and itself'],
    ['permutation','an arrangement where the order of selected items matters','a code uses distinct symbols and changing their order creates a different code'],
    ['probability','a numerical measure from zero to one of how likely an event is','a fair die is rolled and the chance of an even result is requested'],
    ['linear equation','an equation whose variable has degree one','a graph of a relationship forms a straight line and an unknown must be solved'],
    ['deductive reasoning','drawing a necessary conclusion from stated premises','all members satisfy a rule and one known member is tested against that rule'],
    ['median','the middle value after data is arranged in order','a highly skewed data set needs a center less affected by extreme values'],
    ['complementary angles','two angles whose measures sum to 90 degrees','one acute angle is known and the remaining part of a right angle is sought'],
    ['rate','a ratio comparing quantities measured in different units','a journey’s distance and duration are used to calculate speed']
  ],
  'Operating Systems': [
    ['process','a program instance currently being executed','the operating system must track a running application and its resources'],
    ['thread','a unit of execution within a process that can share its memory','two tasks in one application need concurrent work and shared address space'],
    ['virtual memory','a memory-management technique that provides processes an address space beyond physical RAM','the system can run workloads whose combined address spaces exceed installed memory'],
    ['context switch','saving one execution state and restoring another so the CPU can change tasks','the scheduler pauses one runnable task and gives the processor to another'],
    ['deadlock','a state where tasks wait indefinitely for resources held by one another','two processes each hold one lock and wait for the other lock'],
    ['system call','a controlled request from an application to an operating-system service','a program needs the kernel to open a file or create a process'],
    ['page fault','an event raised when an accessed virtual-memory page is not currently mapped in physical memory','a process accesses a valid page that must be loaded from storage'],
    ['semaphore','a synchronization primitive that controls access using a counter','a bounded pool allows only a fixed number of workers into a resource section'],
    ['copy-on-write','a memory optimization that delays copying shared pages until a write occurs','a process fork should share pages efficiently until either process modifies one'],
    ['scheduler','the operating-system component that selects which runnable task executes next','several ready processes compete for CPU time']
  ],
  'Computer Networks': [
    ['IP address','a logical network-layer identifier used to route packets to an interface','a router needs a destination identifier to forward an Internet packet'],
    ['DNS','the naming system that maps domain names to network records such as IP addresses','a browser must find the server address for a human-readable hostname'],
    ['TCP','a transport protocol that provides ordered, reliable byte-stream delivery','an application requires retransmission and ordered delivery of data'],
    ['UDP','a connectionless transport protocol with low overhead and no delivery guarantee','a real-time application prefers timely datagrams and can tolerate occasional loss'],
    ['router','a device that forwards packets between different networks','traffic must move from a local network toward an external destination'],
    ['subnet mask','a value that separates the network portion of an IP address from its host portion','a device must determine whether a destination is on its local subnet'],
    ['TLS','a protocol that protects communications with encryption and server authentication','a browser needs to verify a website and protect data while in transit'],
    ['NAT','a technique that translates addresses between network realms','many private devices share a public IPv4 address through a gateway'],
    ['MTU','the largest packet payload size a network link can carry without fragmentation','a network path needs its maximum transmission unit accounted for'],
    ['BGP','the routing protocol used to exchange reachability information between autonomous systems','large Internet networks advertise which IP prefixes they can route']
  ]
};

const levelText: Record<Difficulty, (term: string, scenario: string) => string> = {
  Easy: (_term, definition) => `Which concept is described as “${definition}”?`,
  Moderate: (_term, scenario) => `A practical task involves ${scenario}. Which concept is the best fit?`,
  Difficult: (_term, scenario) => `When reasoning about a system where ${scenario}, which underlying concept directly applies?`
};
const descriptions: Record<Difficulty, string> = { Easy: 'Warm up with the fundamentals.', Moderate: 'Apply concepts to practical situations.', Difficult: 'Take on advanced technical reasoning.' };
function seededShuffle<T>(items: T[], seed: number): T[] { const result = [...items]; let state = seed; for (let i = result.length - 1; i > 0; i--) { state = (state * 48271) % 2147483647; const j = state % (i + 1); [result[i], result[j]] = [result[j], result[i]]; } return result; }
export function buildSeedQuizzes() {
  return categories.flatMap((category, categoryIndex) => difficulties.map((difficulty, difficultyIndex) => {
    const source = facts[category];
    const questions = source.map(([term, definition, scenario], index) => {
      const answer = term;
      const distractors = source.filter((_, n) => n !== index).map(([other]) => other).slice(0, 3);
      const options = seededShuffle([answer, ...distractors], categoryIndex * 1000 + difficultyIndex * 100 + index + 29);
      return { questionText: `${category}: ${levelText[difficulty](term, difficulty === 'Easy' ? definition : scenario)}`, options, correctAnswer: options.indexOf(answer), explanation: `${term} means ${definition}.` };
    });
    return { title: `${category} • ${difficulty}`, category, difficulty, description: descriptions[difficulty], questions };
  }));
}
