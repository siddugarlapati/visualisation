// Guided models, with a complete C++17 example for each selectable experiment.
const object = (id, kind, label, note) => ({id,kind,label,note});
const lane = (label,...items) => ({label,items});
const step = (title,line,explanation,...lanes) => ({title,line,explanation,lanes});
const program = (headers, declarations, body) => `${headers.split(' ').map(h=>`#include <${h}>`).join('\n')}\n${declarations}\nint main() {\n${body.split('\n').map(s=>'    '+s).join('\n')}\n}`;
const ticket = (id,value,note) => object(id,'ticket',String(value),note);
const topic = (id,title,glyph,desc,question,choices,simulate) => ({id,title,glyph,desc,question,choices,simulate});

export const cppTopics = [
    topic('cpp_classes','Classes & Constructors','badge','Print two badges from one design, then change just one name.',
        'Can two badges made from the same design keep different names?', ['Rename first','Rename second'], choice => {
        const first = choice==='Rename first', target = first?'a':'b';
        const plan = object('plan','blueprint','Badge','A class describes the fields each object will have. The plan is not itself a badge.');
        const badge = (id,name)=>object(id,'badge',`${id}: ${name}`,`This particular badge owns the name ${name}.`);
        const rows = (...badges)=>[lane('Class design',plan),lane('Objects',...badges)];
        const a=badge('a','Mia'), b=badge('b','Sam'), result=first?'Lee Sam':'Mia Lee';
        return {result,why:`The constructor fills in a separate name field for each badge. Changing ${target}.name leaves the other badge alone.`,
            code:program('iostream string', 'struct Badge {\n    std::string name;\n    explicit Badge(std::string n) : name(n) {}\n};', `Badge a{"Mia"};\nBadge b{"Sam"};\n${target}.name = "Lee";\nstd::cout << a.name << " " << b.name;`),
            steps:[step('Draw the design','std::string name;','The blueprint has a space for a name. No badge has been printed yet.',...rows()),
                step('Make the first badge','Badge a{"Mia"};','The constructor uses Mia to fill the name on badge a.',...rows(a)),
                step('Make a separate badge','Badge b{"Sam"};','The same design makes badge b, with its own name, Sam.',...rows(a,b)),
                step(`Rename badge ${target}`,`${target}.name = "Lee";`,`Only the selected badge changes. Reading a and b now gives “${result}”.`,...rows(first?badge('a','Lee'):a,first?b:badge('b','Lee')))]};
    }),
    topic('cpp_inheritance','Inheritance & Virtual','branch','Ring the same bell for a dog or a cat. See which answer comes back.',
        'Why does the same call produce a different sound?', ['Dog','Cat'], animal => {
        const dog=animal==='Dog', result=dog?'Woof':'Meow', pet=object('pet',dog?'dog':'cat',animal,`The actual object is a ${animal}.`);
        const bell=object('call','bell','sound()','The caller knows the Animal interface, not which override will answer.');
        const answer=object('reply','speaker',result,`${animal}::sound returns ${result}.`);
        return {result,why:`A virtual call through an Animal reference uses the actual object's override. Choosing ${animal} selects ${animal}::sound().`,
            code:program('iostream','struct Animal { virtual const char* sound() const = 0; virtual ~Animal() = default; };\nstruct Dog : Animal { const char* sound() const override { return "Woof"; } };\nstruct Cat : Animal { const char* sound() const override { return "Meow"; } };',`${animal} pet;\nAnimal& caller = pet;\nstd::cout << caller.sound();`),
            steps:[step('Meet the animal',`${animal} pet;`,`A real ${animal.toLowerCase()} object exists before anyone calls it.`,lane('Caller'),lane('Animal',pet),lane('Reply')),
                step('Use the shared interface','Animal& caller = pet;','The reference leads to the same animal. It does not make another animal.',lane('Caller',bell),lane('Animal',pet),lane('Reply')),
                step('Dispatch to the override','std::cout << caller.sound();',`The call reaches ${animal}, which replies “${result}”. Switch the animal and compare.`,lane('Caller'),lane('Animal',pet,bell),lane('Reply',answer))]};
    }),
    topic('cpp_templates','Templates (Generics)','stamp','Use one comparison recipe with numbers or words.',
        'How can one recipe compare both numbers and words?', ['Integers','Decimals','Words'], choice=>{
        const [type,a,b,call] = choice==='Integers'?['int',3,7,'larger(3, 7)']:choice==='Decimals'?['double',2.7,1.5,'larger(2.7, 1.5)']:['std::string','pear','lime','larger(std::string("pear"), std::string("lime"))'];
        const pick=a>b?'a':'b',result=String(a>b?a:b), recipe=object('recipe','blueprint','larger<T>','T is the placeholder for the argument type.'), stamp=object('type','stamp',type,`The compiler instantiates larger with ${type}.`);
        const A=ticket('a',a,'Left input'), B=ticket('b',b,'Right input');
        return {result,why:`The compiler chooses ${type} for T. At run time the same comparison picks ${result}${choice==='Words'?' using lexicographic order':''}.`,
            code:program('iostream string','template<class T> T larger(T a, T b) {\n    return a > b ? a : b;\n}',`std::cout << ${call};`),
            steps:[step('Write one recipe','template<class T> T larger(T a, T b) {','The recipe leaves its type open.',lane('Blueprint',recipe),lane('Typed recipe'),lane('Answer')),
                step('Choose the type at compile time',call,`These two arguments tell the compiler to use ${type}.`,lane('Blueprint',recipe),lane('Typed recipe',stamp),lane('Answer')),
                step('Compare the actual values','return a > b ? a : b;',`Compare ${a} and ${b}. ${result} wins.`,lane('Inputs',A,B),lane('Typed recipe',stamp),lane('Answer')),
                step('Return the winner',`std::cout << ${call};`,`The value from ${pick} is returned by value and printed.`,lane('Inputs',A,B),lane('Typed recipe',stamp),lane('Answer',ticket('out',result,'The returned value.')))]};
    }),
    topic('cpp_stl','STL: vector, map, set','containers','Scan tickets into an ordered list, a tally, and a unique collection.',
        'Where does a duplicate ticket go in three different containers?', ['Repeat ticket 3','Add ticket 4'], choice=>{
        const scan=[3,1,choice==='Add ticket 4'?4:3], seen=[], tally=new Map();
        const steps=[step('Open three empty trays','std::vector<int> log;','Each tray answers a different question: arrival order, counts by key, or distinct tickets.',lane('vector · order'),lane('map · counts'),lane('set · unique'))];
        scan.forEach((v,i)=>{seen.push(v);tally.set(v,(tally.get(v)||0)+1); const keys=[...tally.keys()].sort((a,b)=>a-b);
            steps.push(step(`Scan ticket ${v} · ${i+1}/3`,'log.push_back(n); ++counts[n]; unique.insert(n);',`The vector adds a slot. Key ${v} now has count ${tally.get(v)}. ${tally.get(v)>1?'The set already has this ticket and stays unchanged.':'The set adds this new key in order.'}`,
                lane('vector · order',...seen.map((n,j)=>ticket(`v${j}`,n,`Arrival ${j+1}; duplicates are kept.`))),lane('map · counts',...keys.map(k=>ticket(`m${k}`,`${k}: ${tally.get(k)}`,`${k} has been scanned ${tally.get(k)} time(s).`))),lane('set · unique',...keys.map(k=>ticket(`s${k}`,k,'One entry per distinct key.')))));});
        const result=`${scan.length} scans, ${tally.size} distinct`;
        return {steps,result,why:'A vector keeps arrivals in sequence. A map stores one count per key. A set stores each key just once.',code:program('iostream vector map set','',`std::vector<int> log;\nstd::map<int,int> counts;\nstd::set<int> unique;\nfor (int n : {3, 1, ${scan[2]}}) {\n    log.push_back(n); ++counts[n]; unique.insert(n);\n}\nstd::cout << log.size() << " scans, " << unique.size() << " distinct";`)};
    }),
    topic('cpp_smart_pointers','Smart Pointers (RAII)','key','Follow the keys to a resource and see when it is released.',
        'When does the resource disappear if two names can reach it?', ['Shared ownership','Unique ownership'], choice=>{
        const shared=choice==='Shared ownership', file=object('lens','camera','Camera','This is the one managed object. Keys stand for owning smart pointers.'), key=id=>object(id,'key',id,`Smart pointer ${id} owns the camera.`);
        const rows=(owners,alive)=>[lane('Owners',...owners.map(key)),lane('Resource',...(alive?[file]:[]))];
        const make=`auto a = std::make_${shared?'shared':'unique'}<Camera>();`, hand=shared?'auto b = a;':'auto b = std::move(a);';
        return {result:'released',why:shared?'Copying shared_ptr adds an owner, not a camera. Destruction happens when the last owning pointer releases it.':'Moving unique_ptr transfers the only ownership key. Resetting the moved-from pointer does nothing; resetting the new owner destroys the camera.',
            code:program('iostream memory utility','struct Camera { ~Camera() { std::cout << "released"; } };',`${make}\n${hand}\na.reset();\nb.reset();`),
            steps:[step('Acquire one camera',make,'One key and one resource appear together.',...rows(['a'],true)),step(shared?'Share the key':'Transfer the key',hand,shared?'Two owners, still only one camera.':'The key moves to b. Pointer a now holds nullptr.',...rows(shared?['a','b']:['b'],true)),step('Reset a','a.reset();',shared?'One owner remains, so the camera stays alive.':'a has no resource to release. b still owns the camera.',...rows(['b'],true)),step('Release the last owner','b.reset();','The final owning key is gone. The camera destructor runs and prints “released”.',...rows([],false))]};
    }),
    topic('cpp_move_semantics','Move Semantics (&&)','package','Copy a parcel of numbers or hand the existing parcel to another owner.',
        'Does the second vector get a new parcel or the existing one?', ['Move the buffer','Copy the buffer'], choice=>{
        const move=choice==='Move the buffer', line=move?'std::vector<int> b(std::move(a));':'std::vector<int> b(a);';
        const pack=(id,label)=>object(id,'parcel',label,'One parcel represents one vector’s element storage.');
        const original=pack('original','4 · 7 · 2'), destination=move?original:pack('copy','4 · 7 · 2');
        return {result:'9 4',why:move?'std::move permits the move constructor to take the storage. The source remains valid; assign a new value before relying on its contents.':'Copy construction gives b independent storage. Changing a afterwards cannot change the elements of b.',
            code:program('iostream vector utility','',`std::vector<int> a{4,7,2};\n${line}\na.assign(1,9);\nstd::cout << a.front() << " " << b.front();`),
            steps:[step('Pack the numbers','std::vector<int> a{4,7,2};','a owns the parcel containing 4, 7 and 2.',lane('Vector a',original),lane('Vector b')),
                step(move?'Hand over the parcel':'Make a second parcel',line,move?'Watch the original parcel travel from a to b. There is no element-by-element copy.':'The original stays with a. A second parcel with equal values appears at b.',lane('Vector a',...(move?[]:[original])),lane('Vector b',destination)),
                step('Reuse the source','a.assign(1,9);','a now contains just 9; b still starts with 4. The printed values agree in both experiments, but the transfer was different.',lane('Vector a',pack(move?'new':'original','9')),lane('Vector b',destination))]};
    }),
    topic('cpp_exceptions','Exceptions & RAII Safety','lock','Leave a locked room normally or by throwing an exception.',
        'If work fails halfway through, who unlocks the door?', ['Throw an exception','Finish normally'], choice=>{
        const fail=choice==='Throw an exception', line=`bool fail = ${fail};`, door=(locked)=>object('door',locked?'lock':'unlock',locked?'Locked':'Unlocked','A lock_guard unlocks its mutex when the guard is destroyed.'),guard=object('guard','key','guard','The local guard owns the lock until this scope exits.');
        return {result:fail?'caught; unlocked':'done; unlocked',why:'On normal scope exit or unwinding to this handler, the constructed local guard is destroyed. The lock is released before work continues outside the block.',
            code:program('iostream mutex stdexcept','',`std::mutex door;\n${line}\ntry {\n    std::lock_guard<std::mutex> guard(door);\n    if (fail) throw std::runtime_error("stop");\n    std::cout << "done; ";\n} catch (const std::runtime_error&) { std::cout << "caught; "; }\nstd::cout << "unlocked";`),
            steps:[step('Start outside the room','std::mutex door;','The lock starts available.',lane('Scope'),lane('Door',door(false))),step('Enter with a guard','std::lock_guard<std::mutex> guard(door);','Constructing the guard takes the lock.',lane('Scope',guard),lane('Door',door(true))),step(fail?'Interrupt the work':'Finish the work',fail?'if (fail) throw std::runtime_error("stop");':'std::cout << "done; ";',fail?'The exception leaves the try block. The normal print is skipped.':'The normal print runs. Next, control leaves the block.',lane('Scope',guard,object('path',fail?'alert':'ticket',fail?'throw':'done',fail?'Control is heading to the handler.':'The normal path completed.')),lane('Door',door(true))),step('Leave the scope','std::cout << "unlocked";',`The guard is gone and the door is available again. ${fail?'The handler printed caught before this line.':'The handler was never entered.'}`,lane('Scope'),lane('Door',door(false)))]};
    }),
    topic('cpp_stl_algorithms','STL Algorithms & Lambdas','filter','Sort four numbered tiles, then test them until the first match.',
        'Which sorted tile is the first one that passes your rule?', ['Above 3','Above 5'], choice=>{
        const limit=choice==='Above 5'?5:3, raw=[5,1,4,2], sorted=[...raw].sort((a,b)=>a-b), match=sorted.find(n=>n>limit);
        const row=(values)=>lane('Vector',...values.map(n=>ticket(`n${n}`,n,`Tile ${n} keeps its identity when sorting changes its position.`)));
        const steps=[step('Read the unsorted row','std::vector<int> v{5,1,4,2};','The tiles start in arrival order.',row(raw),lane('Test')),
            step('Order the same four tiles','std::sort(v.begin(),v.end());','Watch each labeled tile move to its sorted position. No new values are added.',row(sorted),lane('Test'))];
        const test=`auto it = std::find_if(v.begin(),v.end(), [](int n){ return n > ${limit}; });`;
        for (const n of sorted){steps.push(step(`Test ${n} > ${limit}`,test,n>limit?`Yes. Stop here: ${n} is the first match.`:`No. ${n} does not pass, so move to the next position.`,row(sorted),lane('Test',object('test','filter',`${n} → ${n>limit?'yes':'no'}`,`The lambda returns ${n>limit?'true':'false'} for ${n}.`))));if(n>limit)break;}
        const result=String(match??'no match');
        steps.push(step('Read the result','if (it != v.end()) std::cout << *it; else std::cout << "no match";',match===undefined?'The search reached end(). There is no element to read there.':`The iterator points at ${match}. Read this tile only after checking it is not end().`,row(sorted),lane('Answer',ticket('answer',result,'Printed result of the search.'))));
        return {steps,result,why:'sort changes the order. find_if reads that order and stops on the first true result, or returns end() if every test fails.',code:program('iostream vector algorithm','',`std::vector<int> v{5,1,4,2};\nstd::sort(v.begin(),v.end());\n${test}\nif (it != v.end()) std::cout << *it; else std::cout << "no match";`)};
    }),
];
