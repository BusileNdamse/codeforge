import { createServer } from 'vite';
import { readdir, readFile } from 'node:fs/promises';
import { URL, fileURLToPath } from 'node:url';
import { stdout } from 'node:process';
const server = await createServer({
  server: { middlewareMode: true, hmr: false },
  appType: 'custom',
  logLevel: 'silent',
});
const records = new Map();
// Shared wording takes the earliest priority of all its uses.
function priorityOf(key) {
  if (
    /^ui\.Menu\.(manage|rename|saveName)$/.test(key) ||
    /^ui\.(Grown|GrownLearning|Device|Audio|TakeHome)\./.test(key) ||
    /^ui\.Settings\.(audioContextState|audioState|offlineWorker|active|inactive|widthHeight|soundDiagnostics|appValue)/.test(
      key,
    ) ||
    /^ui\.Common\.(learning|nearly|mastered)$/.test(key) ||
    /^(blockFeedback|feedback)\.(runtime_help|runtime_error|call_depth|zero_division|number_limit|value_type)/.test(
      key,
    )
  )
    return 'P3';
  if (
    /^ui\.Menu\.(canyon|grove)$/.test(key) ||
    /^(concept\.condition|reflection\.2\.|brain\.2\.3)/.test(key) ||
    /^ui\.Play\.(both|worlds|stair|pattern)$/.test(key) ||
    /^(ui\.Factory\.|factory-|concept\.function|reflection\.3\.|brain\.3\.3|ui\.Quiz\.(routine|slot|every|first$|last$)|editor\.(name|taken|recursion|unknown|slot|number)$)/.test(
      key,
    ) ||
    key === 'editor.conditionDepth' ||
    /^(grove-|ui\.Grove\.|story\.bugInstructions\.(sensor|negation|branches|whileStop))/.test(
      key,
    ) ||
    /^(?:can-|gallery\.can-|review-(repeat|nested|pattern)|concept\.loop\.|reflection\.1\.)/.test(
      key,
    ) ||
    /^realRobots\.robots\.(washer|welder|training|cartoon)$/.test(key) ||
    /^ui\.(Cinema|Railway)\./.test(key) ||
    /^ui\.LevelPlayer\.(loopProgress|buildMyLoop|oneRepeat|sixMoves)/.test(
      key,
    ) ||
    /^ui\.Play\.(chunk|hintChunk)$/.test(key) ||
    /^ui\.Region\.(aStretchOfTrack|trackRepaired|travelToLoopCanyon)/.test(
      key,
    ) ||
    /^ui\.Skills\.(saving|takeHomeBoltCanyonPy|youCanNestLoops)/.test(key) ||
    /^ui\.Sky\.boardTheAirship$/.test(key) ||
    /^ui\.PythonPlan\.(rangeValue|loops|doingSomethingAgain|programmersCall)/.test(
      key,
    ) ||
    /^ui\.Cards\.programmersCallThisALoop$/.test(key) ||
    /^ui\.Win\.rideTheLoopLine$/.test(key) ||
    /^ui\.Brain\.learningNowRepeating13$/.test(key) ||
    /^story\.bugInstructions\.(count|placement)$/.test(key)
  )
    return 'P2';
  return 'P1';
}
function add(key, english, context) {
  if (typeof english !== 'string') return;
  // The single-word dock label is the game's character name, even for renamed companions.
  const text =
    key === 'ui.Menu.bolt' ? english : english.replace(/\bBolt\b/g, '{robot}');
  const priority = priorityOf(key);
  const previous = records.get(text);
  if (!previous) records.set(text, { key, text, context, priority });
  else if (priority < previous.priority) previous.priority = priority;
}
function collect(key, data, context) {
  if (typeof data === 'string') add(key, data, context);
  else if (data && typeof data === 'object')
    for (const [k, v] of Object.entries(data))
      collect(key + '.' + k, v, context);
}
try {
  const list = new URL('../src/i18n/english/', import.meta.url);
  for (const name of (await readdir(list)).sort()) {
    const screen = name.replace('.json', '');
    const data = JSON.parse(await readFile(new URL(name, list), 'utf8'));
    collect(
      'ui.' + screen,
      data,
      'Game interface or accessible label on the ' + screen + ' screen.',
    );
  }
  const load = async (path) =>
    server.ssrLoadModule(
      '/@fs/' + fileURLToPath(new URL(path, import.meta.url)),
    );
  const content = await load('../../../packages/content/src/index.ts');
  const { practicePuzzles } = await load(
    '../../../packages/content/src/practice.ts',
  );
  const cards = await load('../src/learning/conceptCards.ts');
  for (const key of [
    'openingLines',
    'lessons',
    'prompts',
    'reactions',
    'clues',
    'bugInstructions',
    'endingLines',
  ])
    collect(
      'story.' + key,
      content[key],
      'Robot dialogue or caption for the child during a mission or story.',
    );
  collect(
    'lab',
    content.en,
    'Lab mission title, objective or hint shown to the child.',
  );
  const { sensorGrove, grovePractice } = await load(
    '../../../packages/content/src/sensor-grove.ts',
  );
  const { automationFactory, factoryPractice } = await load(
    '../../../packages/content/src/automation-factory.ts',
  );
  for (const level of [
    ...automationFactory,
    ...factoryPractice,
    ...content.regions['loop-canyon'],
    ...practicePuzzles,
    ...sensorGrove,
    ...sensorGrove.map(grovePractice),
  ]) {
    collect(
      level.id + '.mission',
      level.messages,
      'Mission briefing, title or hint for ' + level.id + '.',
    );
    collect(
      level.id + '.story',
      level.story,
      'Robot dialogue and machine name in ' + level.id + '.',
    );
  }
  collect(
    'realRobots',
    content.discoveryMessages,
    'Narrator on a real-robot discovery card.',
  );
  for (const [id, card] of Object.entries(content.discoveries))
    add('gallery.' + id, card[1], 'Real-robot card title in the gallery.');
  collect(
    'brain',
    content.brainParts,
    'Field notes describing the robot’s skills.',
  );
  collect(
    'concept',
    cards.cards,
    'Learned card title, example, description or programming term.',
  );
  collect(
    'reflection',
    cards.trickyOptions,
    'Child’s optional end-of-mission reflection.',
  );
  for (const [k, v] of Object.entries(content.modules)) {
    add('module.' + k + '.name', v.name, 'Module name in the robot bay.');
    add(
      'module.' + k + '.description',
      v.description,
      'Module description in the robot bay.',
    );
  }
  for (const item of content.shop)
    add('shop.' + item.id, item.name, 'Item in the robot shop.');
  const { en: errors } = await load(
    '../../../packages/lang/src/messages/en.ts',
  );
  const { en: feedback } = await load(
    '../../../packages/runner/src/messages/en.ts',
  );
  for (const [k, v] of Object.entries({ ...errors, ...feedback }))
    if (v.audience !== 'developer') {
      add(
        'feedback.' + k,
        v.text,
        'Programming feedback shown after running a plan.',
      );
      if (v.text.startsWith('Line {line}: '))
        add(
          'blockFeedback.' + k,
          v.text.slice(13),
          'Programming feedback beside the block.',
        );
    }
  const learning = await load('../../../packages/learning/src/index.ts');
  collect(
    'snack.rule',
    learning.ruleWords,
    'Robot describing a rule learned from the child’s snack examples.',
  );
  for (const skill of learning.skillsFromMastery(learning.initialMastery()))
    add(
      'skill.' + skill.name,
      skill.name,
      'Skill chart and table in the robot bay.',
    );
  for (const mood of content.moods)
    add('mood.' + mood, mood, 'Accessible description of the robot portrait.');
  const workshop = await load('../src/workshop/worlds.ts');
  for (const [i, l] of workshop.levels.entries())
    collect(
      'workshop.' + i,
      [l.name, l.goal],
      'Workshop world name and objective.',
    );
  const blocks = await load('../../../packages/blocks/src/index.ts');
  collect('editor', blocks.messages, 'Block editor feedback for the child.');
  for (const label of [
    'move',
    'turn left',
    'turn right',
    'drop',
    'pick up',
    'wave',
    'repeat',
    'great',
    'good',
    'okay',
    'tricky',
  ])
    add(
      'label.' + label.replaceAll(' ', '.'),
      label,
      'Block label or reflection choice shown to the child.',
    );
  stdout.write(JSON.stringify([...records.values()]));
} finally {
  await server.close();
}
