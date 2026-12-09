import type { Difficulty, LearningLevel } from '../../models/User.js';
import type { VocabCategory } from '../../models/Vocabulary.js';

export interface VocabSeedItem {
  word: string;
  slug: string;
  category: VocabCategory;
  level: LearningLevel;
  difficulty: Difficulty;
  partOfSpeech: string;
  phonetic: string;
  meaning: string;
  exampleSentence: string;
  imageUrl: string;
  fallbackColor: string;
  xpReward: number;
  coinReward: number;
}

const rawVocab: Array<
  [string, VocabCategory, LearningLevel, Difficulty, string, string, string, string, string]
> = [
  // Animals (9)
  ['Elephant', 'Animals', 'Beginner', 'easy', 'noun', '/ˈel.ɪ.fənt/', 'A very large gray mammal with a long trunk and tusks.', 'The elephant sprays cool water with its trunk.', '#6366f1'],
  ['Dolphin', 'Animals', 'Beginner', 'easy', 'noun', '/ˈdɒl.fɪn/', 'A smart sea mammal that swims fast and leaps above waves.', 'A playful dolphin jumped beside the boat.', '#0ea5e9'],
  ['Butterfly', 'Animals', 'Beginner', 'easy', 'noun', '/ˈbʌt.ə.flaɪ/', 'An insect with large colorful wings that flies among flowers.', 'The orange butterfly rested on a daisy.', '#ec4899'],
  ['Penguin', 'Animals', 'Beginner', 'easy', 'noun', '/ˈpeŋ.ɡwɪn/', 'A black-and-white flightless bird that swims in cold oceans.', 'The penguin waddled across the icy shore.', '#3b82f6'],
  ['Squirrel', 'Animals', 'Intermediate', 'medium', 'noun', '/ˈskwɪr.əl/', 'A small furry animal with a bushy tail that climbs trees.', 'The squirrel hid acorns inside the oak tree.', '#f59e0b'],
  ['Chameleon', 'Animals', 'Intermediate', 'medium', 'noun', '/kəˈmiː.li.ən/', 'A lizard that can change its skin color to match its surroundings.', 'The chameleon turned bright green on the leaf.', '#10b981'],
  ['Octopus', 'Animals', 'Intermediate', 'medium', 'noun', '/ˈɒk.tə.pəs/', 'A sea creature with a soft body and eight flexible arms.', 'The clever octopus squeezed through a narrow rock gap.', '#8b5cf6'],
  ['Migration', 'Animals', 'Advanced', 'hard', 'noun', '/maɪˈɡreɪ.ʃən/', 'The seasonal journey of animals from one region to another.', 'Bird migration begins every autumn before winter arrives.', '#6366f1'],
  ['Nocturnal', 'Animals', 'Advanced', 'hard', 'adjective', '/nɒkˈtɜː.nəl/', 'Active mainly during the night rather than the day.', 'Owls are nocturnal hunters with sharp night vision.', '#4f46e5'],

  // Fruits (9)
  ['Apple', 'Fruits', 'Beginner', 'easy', 'noun', '/ˈæp.əl/', 'A crisp, sweet round fruit with red, green, or yellow skin.', 'She packed a shiny red apple for lunch.', '#ef4444'],
  ['Banana', 'Fruits', 'Beginner', 'easy', 'noun', '/bəˈnɑː.nə/', 'A long curved tropical fruit with soft sweet flesh and yellow peel.', 'I sliced a ripe banana over my oatmeal.', '#eab308'],
  ['Strawberry', 'Fruits', 'Beginner', 'easy', 'noun', '/ˈstrɔː.bər.i/', 'A small sweet red berry with tiny seeds on the outside.', 'Fresh strawberries taste delicious with yogurt.', '#f43f5e'],
  ['Mango', 'Fruits', 'Beginner', 'easy', 'noun', '/ˈmæŋ.ɡəʊ/', 'A juicy tropical stone fruit with sweet golden-orange flesh.', 'Cold mango juice is refreshing on a hot afternoon.', '#f97316'],
  ['Pineapple', 'Fruits', 'Intermediate', 'medium', 'noun', '/ˈpaɪn.æp.əl/', 'A large tropical fruit with spiky skin and tangy yellow flesh.', 'We grilled sweet pineapple rings at the picnic.', '#f59e0b'],
  ['Pomegranate', 'Fruits', 'Intermediate', 'medium', 'noun', '/ˈpɒm.ɪ.ɡræn.ɪt/', 'A round red fruit filled with hundreds of jewel-like juicy seeds.', 'He sprinkled ruby pomegranate seeds onto the salad.', '#be123c'],
  ['Avocado', 'Fruits', 'Intermediate', 'medium', 'noun', '/ˌæv.əˈkɑː.dəʊ/', 'A creamy green fruit with a large central pit, rich in healthy fats.', 'Mashed avocado on toast makes a quick breakfast.', '#16a34a'],
  ['Citrus', 'Fruits', 'Advanced', 'hard', 'noun', '/ˈsɪt.rəs/', 'A family of juicy tangy fruits such as oranges, lemons, and limes.', 'Citrus fruits provide plenty of vitamin C.', '#fb923c'],
  ['Orchard', 'Fruits', 'Advanced', 'hard', 'noun', '/ˈɔː.tʃəd/', 'A piece of land planted with fruit or nut trees.', 'In autumn, visitors pick fresh pears in the orchard.', '#15803d'],

  // Vegetables (9)
  ['Carrot', 'Vegetables', 'Beginner', 'easy', 'noun', '/ˈkær.ət/', 'A long crunchy orange root vegetable.', 'The rabbit munched on a fresh carrot.', '#f97316'],
  ['Tomato', 'Vegetables', 'Beginner', 'easy', 'noun', '/təˈmɑː.təʊ/', 'A juicy red plant food widely used as a vegetable in cooking.', 'We added ripe tomatoes to the vegetable soup.', '#dc2626'],
  ['Broccoli', 'Vegetables', 'Beginner', 'easy', 'noun', '/ˈbrɒk.ə.li/', 'A green vegetable with a thick stalk and tree-like florets.', 'Steamed broccoli keeps its bright green color.', '#16a34a'],
  ['Potato', 'Vegetables', 'Beginner', 'easy', 'noun', '/pəˈteɪ.təʊ/', 'A starchy underground tuber that can be baked, boiled, or mashed.', 'Roasted potatoes with herbs smelled wonderful.', '#ca8a04'],
  ['Cucumber', 'Vegetables', 'Intermediate', 'medium', 'noun', '/ˈkjuː.kʌm.bər/', 'A long cool green vegetable often sliced into salads.', 'Thin cucumber slices make water taste crisp.', '#22c55e'],
  ['Spinach', 'Vegetables', 'Intermediate', 'medium', 'noun', '/ˈspɪn.ɪtʃ/', 'A leafy dark-green vegetable packed with iron and vitamins.', 'She blended fresh spinach into a morning smoothie.', '#15803d'],
  ['Eggplant', 'Vegetables', 'Intermediate', 'medium', 'noun', '/ˈeɡ.plɑːnt/', 'A smooth glossy purple vegetable with spongy white flesh.', 'Grilled eggplant slices are popular in Mediterranean dishes.', '#7e22ce'],
  ['Artichoke', 'Vegetables', 'Advanced', 'hard', 'noun', '/ˈɑː.tɪ.tʃəʊk/', 'A thistle-like edible flower bud with tender leaves and a heart.', 'The chef prepared roasted artichoke hearts with lemon.', '#4d7c0f'],
  ['Harvest', 'Vegetables', 'Advanced', 'hard', 'verb', '/ˈhɑː.vɪst/', 'To gather ripe crops from fields or gardens.', 'Farmers harvest pumpkins and squash in October.', '#b45309'],

  // Colors (9)
  ['Crimson', 'Colors', 'Intermediate', 'medium', 'adjective', '/ˈkrɪm.zən/', 'A rich, deep red color leaning slightly toward purple.', 'The sunset painted the clouds a brilliant crimson.', '#dc2626'],
  ['Turquoise', 'Colors', 'Intermediate', 'medium', 'adjective', '/ˈtɜː.kwɔɪz/', 'A bright greenish-blue color like clear tropical sea water.', 'They swam in the calm turquoise lagoon.', '#06b6d4'],
  ['Lavender', 'Colors', 'Beginner', 'easy', 'noun', '/ˈlæv.ən.dər/', 'A soft light-purple color named after the fragrant flower.', 'Her notebook had a calming lavender cover.', '#a855f7'],
  ['Indigo', 'Colors', 'Beginner', 'easy', 'noun', '/ˈɪn.dɪ.ɡəʊ/', 'A deep color between blue and violet in the rainbow.', 'The night sky faded into rich indigo after dusk.', '#4f46e5'],
  ['Emerald', 'Colors', 'Intermediate', 'medium', 'adjective', '/ˈem.ər.əld/', 'A vivid deep green color like a precious gemstone.', 'Emerald hills surrounded the quiet valley.', '#10b981'],
  ['Amber', 'Colors', 'Beginner', 'easy', 'noun', '/ˈæm.bər/', 'A warm golden-orange color like honey or fossilized resin.', 'Autumn leaves glowed amber in the afternoon sun.', '#f59e0b'],
  ['Violet', 'Colors', 'Beginner', 'easy', 'noun', '/ˈvaɪə.lət/', 'A bright bluish-purple color at the short end of the visible spectrum.', 'Tiny violet blossoms grew along the garden path.', '#8b5cf6'],
  ['Monochrome', 'Colors', 'Advanced', 'hard', 'adjective', '/ˈmɒn.ə.krəʊm/', 'Using only one color or shades of black, white, and gray.', 'The gallery exhibited striking monochrome photographs.', '#475569'],
  ['Iridescent', 'Colors', 'Advanced', 'hard', 'adjective', '/ˌɪr.ɪˈdes.ənt/', 'Showing luminous rainbow-like colors that shift with the angle of light.', 'Soap bubbles shimmered with iridescent colors.', '#ec4899'],

  // Nature (9)
  ['Mountain', 'Nature', 'Beginner', 'easy', 'noun', '/ˈmaʊn.tɪn/', 'A very high natural landform rising steeply above the surrounding land.', 'Snow covered the peak of the tall mountain.', '#64748b'],
  ['Waterfall', 'Nature', 'Beginner', 'easy', 'noun', '/ˈwɔː.tə.fɔːl/', 'A cascade of water falling from a high rock ledge into a pool.', 'Mist rose from the base of the roaring waterfall.', '#0ea5e9'],
  ['Rainbow', 'Nature', 'Beginner', 'easy', 'noun', '/ˈreɪn.bəʊ/', 'A curved arch of seven colors seen in the sky after rain.', 'A bright rainbow appeared behind the clouds.', '#8b5cf6'],
  ['Forest', 'Nature', 'Beginner', 'easy', 'noun', '/ˈfɒr.ɪst/', 'A large area covered closely with trees and undergrowth.', 'Sunlight filtered through the tall pine forest.', '#16a34a'],
  ['Glacier', 'Nature', 'Intermediate', 'medium', 'noun', '/ˈɡlæs.i.ər/', 'A huge slow-moving river of compacted snow and ice.', 'Scientists measured how fast the alpine glacier moved.', '#38bdf8'],
  ['Canyon', 'Nature', 'Intermediate', 'medium', 'noun', '/ˈkæn.jən/', 'A deep narrow valley with steep rocky sides carved by a river.', 'The river winds through a dramatic red-rock canyon.', '#ea580c'],
  ['Horizon', 'Nature', 'Intermediate', 'medium', 'noun', '/həˈraɪ.zən/', 'The distant line where the earth or ocean appears to meet the sky.', 'Sailboats sailed steadily toward the golden horizon.', '#f59e0b'],
  ['Ecosystem', 'Nature', 'Advanced', 'hard', 'noun', '/ˈiː.kəʊˌsɪs.təm/', 'A community of living things interacting with their physical environment.', 'Coral reefs support a diverse marine ecosystem.', '#0d9488'],
  ['Photosynthesis', 'Nature', 'Advanced', 'hard', 'noun', '/ˌfəʊ.təʊˈsɪn.θə.sɪs/', 'The process plants use to turn sunlight, water, and air into food.', 'Green leaves perform photosynthesis during daylight hours.', '#15803d'],

  // Household items (9)
  ['Lamp', 'Household items', 'Beginner', 'easy', 'noun', '/læmp/', 'A device that produces light for reading or illuminating a room.', 'Turn on the desk lamp before reading at night.', '#f59e0b'],
  ['Sofa', 'Household items', 'Beginner', 'easy', 'noun', '/ˈsəʊ.fə/', 'A long comfortable upholstered seat for two or more people.', 'The family gathered on the soft living room sofa.', '#6366f1'],
  ['Mirror', 'Household items', 'Beginner', 'easy', 'noun', '/ˈmɪr.ər/', 'A smooth glass surface that reflects a clear image.', 'She checked her smile in the hallway mirror.', '#38bdf8'],
  ['Kettle', 'Household items', 'Beginner', 'easy', 'noun', '/ˈket.əl/', 'A container with a spout used for boiling water.', 'The kettle whistled when the water started boiling.', '#64748b'],
  ['Curtain', 'Household items', 'Intermediate', 'medium', 'noun', '/ˈkɜː.tən/', 'A piece of fabric hung over a window for shade or privacy.', 'Light linen curtains swayed in the morning breeze.', '#8b5cf6'],
  ['Bookshelf', 'Household items', 'Intermediate', 'medium', 'noun', '/ˈbʊk.ʃelf/', 'A piece of furniture with horizontal shelves for storing books.', 'He arranged his novels neatly on the wooden bookshelf.', '#b45309'],
  ['Thermostat', 'Household items', 'Intermediate', 'medium', 'noun', '/ˈθɜː.mə.stæt/', 'A device that monitors and controls indoor temperature.', 'Set the thermostat to twenty-one degrees for comfort.', '#0ea5e9'],
  ['Appliance', 'Household items', 'Advanced', 'hard', 'noun', '/əˈplaɪ.əns/', 'An electrical machine designed for a specific household task.', 'A refrigerator is an essential kitchen appliance.', '#475569'],
  ['Chandelier', 'Household items', 'Advanced', 'hard', 'noun', '/ˌʃæn.dəˈlɪər/', 'A decorative hanging light fixture with multiple branches.', 'A crystal chandelier sparkled above the dining table.', '#eab308'],

  // Transportation (9)
  ['Bicycle', 'Transportation', 'Beginner', 'easy', 'noun', '/ˈbaɪ.sɪ.kəl/', 'A two-wheeled vehicle powered by pushing pedals with your feet.', 'Riding a bicycle to school is fun and eco-friendly.', '#10b981'],
  ['Train', 'Transportation', 'Beginner', 'easy', 'noun', '/treɪn/', 'A connected line of railway cars pulled along steel tracks.', 'The express train arrived right on schedule.', '#3b82f6'],
  ['Airplane', 'Transportation', 'Beginner', 'easy', 'noun', '/ˈeə.pleɪn/', 'A powered flying vehicle with fixed wings.', 'The airplane soared smoothly above white clouds.', '#0ea5e9'],
  ['Subway', 'Transportation', 'Beginner', 'easy', 'noun', '/ˈsʌb.weɪ/', 'An underground electric railway system in a large city.', 'Taking the subway helps commuters avoid heavy traffic.', '#6366f1'],
  ['Helicopter', 'Transportation', 'Intermediate', 'medium', 'noun', '/ˈhel.ɪ.kɒp.tər/', 'An aircraft lifted by large spinning overhead rotor blades.', 'The rescue helicopter landed safely on the hilltop.', '#ef4444'],
  ['Ferry', 'Transportation', 'Intermediate', 'medium', 'noun', '/ˈfer.i/', 'A boat that regularly carries passengers and vehicles across water.', 'We took a morning ferry across the calm bay.', '#0284c7'],
  ['Scooter', 'Transportation', 'Intermediate', 'medium', 'noun', '/ˈskuː.tər/', 'A light two-wheeled vehicle steered with handlebars.', 'She zipped through the park on her electric scooter.', '#ec4899'],
  ['Commute', 'Transportation', 'Advanced', 'hard', 'verb', '/kəˈmjuːt/', 'To travel regularly between home and work or school.', 'Many residents commute by rail into the city center.', '#4f46e5'],
  ['Itinerary', 'Transportation', 'Advanced', 'hard', 'noun', '/aɪˈtɪn.ər.ər.i/', 'A planned route or detailed schedule for a journey.', 'Our travel itinerary includes two museum visits.', '#7c3aed'],

  // Education (9)
  ['Notebook', 'Education', 'Beginner', 'easy', 'noun', '/ˈnəʊt.bʊk/', 'A bound pad of paper used for writing notes and homework.', 'Write new English words in your vocabulary notebook.', '#6366f1'],
  ['Library', 'Education', 'Beginner', 'easy', 'noun', '/ˈlaɪ.brər.i/', 'A quiet building or room containing books and study resources.', 'Students borrow science and story books from the library.', '#8b5cf6'],
  ['Dictionary', 'Education', 'Beginner', 'easy', 'noun', '/ˈdɪk.ʃən.ər.i/', 'A reference book or app that explains word meanings and pronunciation.', 'Look up unfamiliar words in an English dictionary.', '#0ea5e9'],
  ['Backpack', 'Education', 'Beginner', 'easy', 'noun', '/ˈbæk.pæk/', 'A bag with shoulder straps used to carry books and supplies.', 'He zipped his laptop and pens inside his backpack.', '#f59e0b'],
  ['Experiment', 'Education', 'Intermediate', 'medium', 'noun', '/ɪkˈsper.ɪ.mənt/', 'A scientific test done to discover or verify how something works.', 'The class conducted a volcano experiment in the lab.', '#10b981'],
  ['Scholarship', 'Education', 'Intermediate', 'medium', 'noun', '/ˈskɒl.ə.ʃɪp/', 'A financial award given to support a student’s education.', 'She earned a merit scholarship for her top grades.', '#3b82f6'],
  ['Presentation', 'Education', 'Intermediate', 'medium', 'noun', '/ˌprez.ənˈteɪ.ʃən/', 'A structured talk showing information or slides to an audience.', 'His team delivered a clear presentation on renewable energy.', '#ec4899'],
  ['Curriculum', 'Education', 'Advanced', 'hard', 'noun', '/kəˈrɪk.jə.ləm/', 'The complete set of courses and topics taught in a school.', 'The updated curriculum emphasizes interactive speaking practice.', '#4f46e5'],
  ['Comprehension', 'Education', 'Advanced', 'hard', 'noun', '/ˌkɒm.prɪˈhen.ʃən/', 'The ability to understand written or spoken language clearly.', 'Daily reading boosts both vocabulary and comprehension.', '#7c3aed'],

  // Food (9)
  ['Bread', 'Food', 'Beginner', 'easy', 'noun', '/bred/', 'A staple baked food made from flour, water, and yeast.', 'Warm whole-grain bread smelled delicious from the bakery.', '#d97706'],
  ['Cheese', 'Food', 'Beginner', 'easy', 'noun', '/tʃiːz/', 'A savory dairy food made from pressed milk curds.', 'Melted cheese topped the homemade vegetable pizza.', '#eab308'],
  ['Pancake', 'Food', 'Beginner', 'easy', 'noun', '/ˈpæn.keɪk/', 'A thin flat round cake cooked in a pan, often eaten for breakfast.', 'Fluffy pancakes with blueberries are a weekend treat.', '#f59e0b'],
  ['Soup', 'Food', 'Beginner', 'easy', 'noun', '/suːp/', 'A warm liquid dish made by simmering vegetables, beans, or meat.', 'A bowl of lentil soup warms you up on chilly days.', '#ef4444'],
  ['Sandwich', 'Food', 'Intermediate', 'medium', 'noun', '/ˈsæn.wɪtʃ/', 'Two slices of bread with flavorful fillings placed between them.', 'She made a fresh veggie sandwich with crisp lettuce.', '#10b981'],
  ['Noodles', 'Food', 'Intermediate', 'medium', 'noun', '/ˈnuː.dəlz/', 'Long thin strips of dough boiled or stir-fried in dishes.', 'Stir-fried noodles with sesame seeds tasted amazing.', '#f97316'],
  ['Croissant', 'Food', 'Intermediate', 'medium', 'noun', '/ˈkrwæs.ɒ̃/', 'A flaky crescent-shaped French pastry made with layered butter.', 'He enjoyed a warm croissant with morning tea.', '#ca8a04'],
  ['Ingredient', 'Food', 'Advanced', 'hard', 'noun', '/ɪnˈɡriː.di.ənt/', 'Any individual food item used to prepare a recipe.', 'Fresh basil is the secret ingredient in this pasta sauce.', '#16a34a'],
  ['Nutritious', 'Food', 'Advanced', 'hard', 'adjective', '/njuːˈtrɪʃ.əs/', 'Containing valuable vitamins, minerals, and energy for health.', 'A colorful bowl of grains and greens makes a nutritious meal.', '#059669'],

  // Human body (9)
  ['Brain', 'Human body', 'Beginner', 'easy', 'noun', '/breɪn/', 'The organ inside the skull that controls thinking, memory, and movement.', 'Learning a new language keeps your brain active and sharp.', '#ec4899'],
  ['Heart', 'Human body', 'Beginner', 'easy', 'noun', '/hɑːt/', 'The muscular organ in the chest that pumps blood through the body.', 'Your heart beats faster when you sprint or dance.', '#ef4444'],
  ['Shoulder', 'Human body', 'Beginner', 'easy', 'noun', '/ˈʃəʊl.dər/', 'The upper joint connecting your arm to your torso.', 'Carry your bag evenly so one shoulder does not ache.', '#6366f1'],
  ['Elbow', 'Human body', 'Beginner', 'easy', 'noun', '/ˈel.bəʊ/', 'The middle joint where your upper and lower arm bend.', 'Bend your elbow when waving hello to a friend.', '#8b5cf6'],
  ['Skeleton', 'Human body', 'Intermediate', 'medium', 'noun', '/ˈskel.ɪ.tən/', 'The internal framework of bones supporting the human body.', 'An adult human skeleton has 206 bones.', '#64748b'],
  ['Muscle', 'Human body', 'Intermediate', 'medium', 'noun', '/ˈmʌs.əl/', 'Body tissue that contracts to produce strength and movement.', 'Stretching warms up every leg muscle before running.', '#f43f5e'],
  ['Lungs', 'Human body', 'Intermediate', 'medium', 'noun', '/lʌŋz/', 'The pair of spongy organs in the chest used for breathing air.', 'Deep breathing fills your lungs with fresh oxygen.', '#0ea5e9'],
  ['Posture', 'Human body', 'Advanced', 'hard', 'noun', '/ˈpɒs.tʃər/', 'The position in which you hold your body when sitting or standing.', 'Good posture prevents neck strain during study sessions.', '#4f46e5'],
  ['Circulation', 'Human body', 'Advanced', 'hard', 'noun', '/ˌsɜː.kjəˈleɪ.ʃən/', 'The continuous flow of blood through the heart and blood vessels.', 'Regular walking improves healthy blood circulation.', '#dc2626'],

  // Emotions (9)
  ['Cheerful', 'Emotions', 'Beginner', 'easy', 'adjective', '/ˈtʃɪə.fəl/', 'Noticeably happy, bright, and optimistic.', 'Her cheerful greeting brightened the whole classroom.', '#f59e0b'],
  ['Curious', 'Emotions', 'Beginner', 'easy', 'adjective', '/ˈkjʊə.ri.əs/', 'Eager to learn, explore, or know more about something.', 'The curious student asked thoughtful science questions.', '#6366f1'],
  ['Calm', 'Emotions', 'Beginner', 'easy', 'adjective', '/kɑːm/', 'Peaceful, relaxed, and free from worry or anger.', 'Listening to soft rain helps me feel calm.', '#0ea5e9'],
  ['Proud', 'Emotions', 'Beginner', 'easy', 'adjective', '/praʊd/', 'Feeling deep pleasure from an achievement or effort.', 'She felt proud after completing her first English speech.', '#8b5cf6'],
  ['Grateful', 'Emotions', 'Intermediate', 'medium', 'adjective', '/ˈɡreɪt.fəl/', 'Feeling thankful and appreciative for kindness or help.', 'We are grateful to mentors who encourage our learning.', '#10b981'],
  ['Anxious', 'Emotions', 'Intermediate', 'medium', 'adjective', '/ˈæŋk.ʃəs/', 'Feeling nervous or uneasy about an upcoming event.', 'Taking slow breaths helps when you feel anxious before a test.', '#f97316'],
  ['Determined', 'Emotions', 'Intermediate', 'medium', 'adjective', '/dɪˈtɜː.mɪnd/', 'Having a firm decision to keep trying until you succeed.', 'A determined learner practices a little bit every day.', '#4f46e5'],
  ['Resilient', 'Emotions', 'Advanced', 'hard', 'adjective', '/rɪˈzɪl.i.ənt/', 'Able to recover quickly from setbacks or difficult challenges.', 'Resilient learners treat mistakes as helpful stepping stones.', '#059669'],
  ['Empathetic', 'Emotions', 'Advanced', 'hard', 'adjective', '/ˌem.pəˈθet.ɪk/', 'Able to understand and share the feelings of another person.', 'Being empathetic makes teamwork kinder and stronger.', '#ec4899'],

  // Daily activities (9)
  ['Breakfast', 'Daily activities', 'Beginner', 'easy', 'noun', '/ˈbrek.fəst/', 'The first meal of the day eaten in the morning.', 'Eating a healthy breakfast gives you energy for class.', '#f59e0b'],
  ['Exercise', 'Daily activities', 'Beginner', 'easy', 'verb', '/ˈek.sə.saɪz/', 'To move your body actively to stay healthy and strong.', 'I exercise for twenty minutes every morning.', '#10b981'],
  ['Journal', 'Daily activities', 'Beginner', 'easy', 'verb', '/ˈdʒɜː.nəl/', 'To write down daily thoughts, goals, or reflections.', 'She likes to journal three English sentences before bed.', '#8b5cf6'],
  ['Stretch', 'Daily activities', 'Beginner', 'easy', 'verb', '/stretʃ/', 'To extend your arms, legs, or back to relieve stiffness.', 'Stand up and stretch between long study blocks.', '#0ea5e9'],
  ['Organize', 'Daily activities', 'Intermediate', 'medium', 'verb', '/ˈɔː.ɡə.naɪz/', 'To arrange things or tasks neatly and systematically.', 'Take five minutes to organize your study desk.', '#6366f1'],
  ['Collaborate', 'Daily activities', 'Intermediate', 'medium', 'verb', '/kəˈlæb.ə.reɪt/', 'To work together with others toward a shared goal.', 'Students collaborate on group projects every Friday.', '#3b82f6'],
  ['Volunteer', 'Daily activities', 'Intermediate', 'medium', 'verb', '/ˌvɒl.ənˈtɪər/', 'To freely offer your time to help others or your community.', 'He loves to volunteer at the local reading club.', '#ec4899'],
  ['Prioritize', 'Daily activities', 'Advanced', 'hard', 'verb', '/praɪˈɒr.ɪ.taɪz/', 'To decide which tasks are most important and do them first.', 'Learn to prioritize urgent assignments before relaxing.', '#4f46e5'],
  ['Reflect', 'Daily activities', 'Advanced', 'hard', 'verb', '/rɪˈflekt/', 'To think deeply and carefully about past experiences or learning.', 'Take time each week to reflect on your progress.', '#7c3aed'],
];

export const vocabularySeedData: VocabSeedItem[] = rawVocab.map(
  ([word, category, level, difficulty, partOfSpeech, phonetic, meaning, exampleSentence, fallbackColor]) => {
    const slug = word.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const xpReward = difficulty === 'easy' ? 10 : difficulty === 'medium' ? 15 : 20;
    const coinReward = difficulty === 'easy' ? 5 : difficulty === 'medium' ? 8 : 12;
    return {
      word,
      slug,
      category,
      level,
      difficulty,
      partOfSpeech,
      phonetic,
      meaning,
      exampleSentence,
      imageUrl: `/images/vocab/${slug}.svg`,
      fallbackColor,
      xpReward,
      coinReward,
    };
  }
);
