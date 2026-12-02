// A comment after a statement is its guided narration. Guides are built from actual runs.
const lesson = (id, title, intro, code, expected, input = '') => ({ id, title, intro, code, expected, input });
// Only strip teaching notes from our own examples. Never rewrite a learner's source.
export const exampleCode = (topic,lang) => topic.code.split('\n').map(line=>line.split(lang==='c' ? /\s+\/\/\s+/ : /\s+#\s+/)[0]).join('\n');
const c = (id, title, intro, body, expected, prefix = '', input = '') => lesson(id, title, intro,
    `#include <stdio.h>\n${prefix ? prefix + '\n' : ''}int main(void) {\n${body.split('\n').map(line => '    ' + line).join('\n')}\n    return 0;\n}`, expected, input);

export const lessons = {
    python: [
        lesson('variables', 'Variables & types', 'The word coins is a name for a count. Each gold disk in this example stands for one coin.', `coins = 2  # Remember the starting count, 2, under the name coins.
coins = coins + 3  # Read the old count first. Two plus three is five, so replace 2 with 5.
print(coins)  # Copy the count to the screen. Printing does not add or remove a coin.`, '5'),
        lesson('input', 'Input, output & conversion', 'A keyboard sends text, even when you type digits. Convert the text before doing arithmetic.', `text = input()  # Read one line from the input box.
age = int(text)  # Turn the written digits into a number.
print(age + 1)  # Show next year’s age.`, '10', '9'),
        lesson('operators', 'Arithmetic & comparisons', 'Share seven apples between two people. Division, remainder and comparisons answer different questions.', `apples = 7
each = apples // 2  # Give each person the same whole number of apples.
left = apples % 2  # Count what remains on the table.
print(each, left, left > 0)  # Is there anything left over?`, '3 1 True'),
        lesson('branches', 'Decisions: if & else', 'A decision is a fork in the road. Only the path whose condition fits is taken.', `rain = True  # Look outside before deciding what to carry.
if rain:
    bag = "umbrella"  # On a rainy day, pack an umbrella.
else:
    bag = "sunglasses"
print(bag)`, 'umbrella'),
        lesson('strings', 'Strings, slicing & f-strings', 'A string is a row of characters. Take a slice, then slip it into a message.', `word = "sunshine"  # Begin with eight letters in order.
sun = word[:3]  # Keep positions zero through two.
message = f"Hello, {sun}!"  # Fill the gap in a sentence.
print(message)`, 'Hello, sun!'),
        lesson('lists', 'Lists & shared references', 'Two labels can point to the same shopping basket. Add an item through either label and both see it.', `basket = ["pear"]  # Put a pear in a new basket.
cart = basket  # Give the same basket a second name.
cart.append("lime")  # Both names now show the extra fruit.
print(basket[1])`, 'lime'),
        lesson('dicts', 'Dictionaries', 'Like a phone book, a dictionary lets you look up a value by its name.', `stock = {"tea": 4}  # Store a count under the label tea.
stock["tea"] -= 1  # Sell one and update that entry.
print(stock["tea"])  # Look up the count without searching a list.`, '3'),
        lesson('tuples_sets', 'Tuples & sets', 'A tuple keeps an ordered record. A set answers a different question: which distinct things appeared?', `pair = ("red", "red")  # Keep both entries, in order.
colors = set(pair)  # Repeated colors share one place in a set.
print(len(pair), len(colors))`, '2 1'),
        lesson('for_loop', 'For loops & range', 'Visit three shelves in order. Shelf 1 holds one box, shelf 2 holds two, and shelf 3 holds three.', `total = 0  # Start with an empty pile.
for shelf in range(1, 4):
    total += shelf  # Add the current shelf number, then visit the next shelf.
print(total)  # The stop value four was never visited.`, '6'),
        lesson('while_loop', 'While loops, break & continue', 'Keep counting down while there is time. A loop can skip a turn or leave early.', `n = 5
while n > 0:
    n -= 1  # Tick once before deciding what to do.
    if n == 3:
        continue  # Skip printing three and go back to the next tick.
    if n == 1:
        break  # At one, leave the loop before printing.
    print(n)`, '4\n2'),
        lesson('functions', 'Functions & arguments', 'A function is a reusable recipe. Give it ingredients and take its answer back to the caller.', `def price(count, each=2):
    cost = count * each  # This recipe has its own local names.
    return cost  # Send the answer back.
bill = price(3)  # The default price is two per item.
print(bill)`, '6'),
        lesson('recursion', 'Recursion & the call stack', 'Each helper asks a helper with a smaller job. The smallest job answers first.', `def steps(n):
    if n == 0:  # Check whether this helper has any stairs left.
        return 0  # No stairs left: this helper can answer without asking another one.
    smaller = steps(n - 1)  # The smaller helper has answered. Keep its count here.
    return 1 + smaller  # Hand one more step back to the caller.
print(steps(3))`, '3'),
        lesson('lambda', 'Lambda, map & filter', 'A filter picks items; a map changes each picked item. Here we double just the big orders.', `orders = [1, 3, 4]
big = list(filter(lambda n: n > 2, orders))  # Keep orders bigger than two.
doubled = list(map(lambda n: n * 2, big))  # Double each remaining order.
print(doubled)`, '[6, 8]'),
        lesson('list_comprehension', 'List comprehensions', 'One short recipe can build a whole row of answers.', `numbers = [1, 2, 3, 4]  # Start with four candidates.
squares = [n*n for n in numbers if n % 2 == 0]  # Keep even numbers and square each one.
print(squares)`, '[4, 16]'),
        lesson('comprehensions_adv', 'Dictionary & set comprehensions', 'Make name tags with word lengths, then collect just the distinct lengths.', `words = ["hi", "to", "hey"]
sizes = {w: len(w) for w in words}  # Each word gets its own length label.
unique = {len(w) for w in words}  # The two short words contribute the same length.
print(sorted(unique))`, '[2, 3]'),
        lesson('sorting_advanced', 'Stable sorting by a key', 'Order tickets by price. Tickets with the same price stay in the order they arrived.', `tickets = [("A", 3), ("B", 1), ("C", 1)]  # B arrived before C.
tickets.sort(key=lambda ticket: ticket[1])  # Compare prices, not names.
print([t[0] for t in tickets])  # B still comes before C.`, "['B', 'C', 'A']"),
        lesson('error_handling', 'Exceptions & cleanup', 'An exception is a detour. A matching handler can explain what went wrong and let the program continue.', `try:
    amount = int("pear")
except ValueError:
    amount = 0  # The word was not a number. Use a fallback.
finally:
    print(amount)  # This cleanup step follows either path.`, '0'),
        lesson('oop', 'Classes & objects', 'A class is a blank badge design. Each badge made from it can carry a different name.', `class Badge:
    def __init__(self, name):
        self.name = name  # Write a name on this particular badge.
first = Badge("Mia")
second = Badge("Sam")  # A second badge keeps its own name.
print(first.name, second.name)`, 'Mia Sam'),
        lesson('inheritance', 'Inheritance & super', 'Start with a basic greeting, then let a more specific kind of greeter add to it.', `class Greeter:
    def hello(self): return "Hi"  # The parent supplies the basic greeting.
class Host(Greeter):
    def hello(self):
        base = super().hello()  # Ask the parent for its greeting.
        return base + ", guest!"  # Extend it for a visitor.
print(Host().hello())`, 'Hi, guest!'),
        lesson('generators', 'Generators & yield', 'A dispenser gives out one ticket at a time and remembers where it stopped.', `def tickets():
    for n in range(1, 4):
        yield n  # Hand out one ticket, then pause here.
roll = tickets()
first = next(roll)  # Ask for just the first ticket.
second = next(roll)  # Resume the same dispenser.
print(first, second)`, '1 2'),
        lesson('decorators', 'Decorators & closures', 'Wrap a gift without changing what is inside. A decorator wraps a function in extra behavior.', `def wrap(fn):
    def wrapped():
        return "[" + fn() + "]"  # Call the original and wrap its answer.
    return wrapped
@wrap
def gift(): return "tea"  # The original gift is still tea.
print(gift())  # The public name now calls the wrapper.`, '[tea]'),
        lesson('modules', 'Modules & imports', 'A module is a toolbox. Import one tool rather than rebuilding it.', `from math import isqrt  # Borrow the whole-number square-root tool.
side = isqrt(25)  # Find the side of a square made from 25 tiles.
print(side)`, '5'),
        lesson('file_io', 'Reading & writing files', 'A file keeps a note between opening it to write and opening it to read. Lab files last for one run.', `with open("note.txt", "w") as note:
    note.write("milk")  # Write the shopping note into the virtual file.
with open("note.txt") as note:
    item = note.read()  # Open it again and read the saved text.
print(item)`, 'milk'),
        lesson('context_managers', 'Context managers: with', 'Borrow a notebook for one task. The with block returns it even when the task ends early.', `from io import StringIO
with StringIO("hello") as book:
    word = book.read()  # The notebook is open inside the block.
closed = book.closed  # Leaving the block closes it automatically.
print(word, closed)`, 'hello True'),
        lesson('oop_dunder', 'Special methods', 'Teach Python what a familiar operation should mean for your own object.', `class Basket:
    def __len__(self):
        return 3  # Tell Python how many items this basket represents.
count = len(Basket())  # len asks the object for its size.
print(count)`, '3'),
        lesson('dataclasses', 'Dataclasses & type hints', 'Describe the fields on a record card. Python supplies the routine work of filling in the card.', `from dataclasses import dataclass
@dataclass
class Ticket:
    seat: int
    zone: str = "blue"
card = Ticket(7)  # Fill in the seat; keep the default zone.
print(card.seat, card.zone)  # Read the two labeled fields.`, '7 blue'),
        lesson('abstract_classes', 'Abstract classes', 'A template can require every ticket machine to provide a price, even if machines set prices differently.', `from abc import ABC, abstractmethod
class Machine(ABC):
    @abstractmethod
    def price(self): pass
class Bus(Machine):
    def price(self): return 2  # The bus supplies the missing rule.
fare = Bus().price()  # This machine now fulfills the template.
print(fare)`, '2'),
        lesson('async_await', 'Async & await', 'A task can give up its turn while it waits, then resume. The editor supports top-level await.', `import asyncio
async def serve():
    order = "tea"  # Remember the order in this task.
    await asyncio.sleep(0)  # Give another ready task a turn.
    return order  # Resume with the same order.
drink = await serve()
print(drink)`, 'tea'),
    ],
    c: [
        c('variables', 'Variables & types', 'The word coins names a space for a whole number. Each gold disk in this example stands for one coin.', `int coins = 2; // Remember the starting count, 2, in the space named coins.
coins += 3; // Read the old count first. Two plus three is five, so replace 2 with 5.
printf("%d\\n", coins); // Copy the count to the screen. Printing does not add or remove a coin.`, '5'),
        c('input', 'Input & formatted output', 'Read digits into a numbered box, then print its contents. The ampersand tells scanf where the box is.', `int age = 0; // Make space for the age before reading the keyboard.
if (scanf("%d", &age) == 1) {
    printf("%d\\n", age + 1); // Show next year’s age if a number was read.
}`, '10', '', '9'),
        c('operators', 'Arithmetic & conversion', 'Sharing five slices between two people gives different answers when fractions are allowed.', `int slices = 5;
int whole = slices / 2; // Whole-number division drops the fraction.
double share = (double)slices / 2; // Convert before dividing to keep half a slice.
printf("%d %.1f\\n", whole, share);`, '2 2.5'),
        c('branches', 'Decisions & switch', 'A switch is a set of labeled doors. The number on the ticket chooses one door.', `int door = 2; // Read the ticket number.
switch (door) {
    case 1: puts("Red"); break;
    case 2:
        puts("Blue"); // Door two matched, so show Blue.
        break;
    default: puts("Lobby");
}`, 'Blue'),
        c('loops', 'For loops & counters', 'Count one more box on each trip. A loop repeats the same job with a changing number.', `int boxes = 0; // Start with an empty pile.
for (int trip = 1; trip <= 3; trip++) {
    boxes += trip; // Add this trip’s boxes to the pile.
}
printf("%d\\n", boxes); // Show the final pile.`, '6'),
        c('while', 'While, do-while & break', 'A do-while loop makes at least one trip. Check whether another trip is needed at the end.', `int fuel = 3; // Start with three units of fuel.
do {
    fuel--; // Spend one unit on the trip.
    if (fuel == 1) break;
} while (fuel > 0);
printf("%d\\n", fuel);`, '1'),
        c('c_arrays', 'Arrays & indexes', 'An array is a row of numbered lockers. The first locker is numbered zero.', `int lockers[3] = {2, 4, 6}; // Fill three neighboring lockers.
lockers[1] = 9; // Replace only the middle locker.
printf("%d\\n", lockers[1]);`, '9'),
        c('strings', 'Characters & strings', 'A C string is a row of letters with a special zero byte marking the end.', `char name[] = "Sam"; // The word occupies four spaces including its end marker.
name[0] = 'P'; // Change one letter without changing the end marker.
printf("%s %d\\n", name, name[3]); // Print the new name and the marker.`, 'Pam 0'),
        c('c_functions_scope', 'Functions, arguments & scope', 'Hand a copy of a number to a helper. Changing the copy does not change the original.', `int coins = 3; // The caller keeps its own number.
int result = twice(coins); // Collect the answer from the helper.
printf("%d %d\\n", coins, result);`, '3 6', `int twice(int n) {
    n *= 2; // Double only the helper’s copy.
    return n;
}`),
        c('recursion', 'Recursion & the call stack', 'A helper can ask another copy of itself to solve a smaller job. Each copy remembers its own number.', `int total = sum(3); // Collect the answers as the helpers return.
printf("%d\\n", total);`, '6', `int sum(int n) {
    if (n == 0) { // Check whether this helper has anything left to add.
        return 0; // At zero there is nothing more to add.
    }
    int rest = sum(n - 1); // The smaller helper has answered. Keep its sum here.
    return n + rest;
}`),
        c('c_pointers', 'Pointers & addresses', 'A pointer is like a slip of paper with a locker address. Follow it to change the original locker.', `int coins = 2; // Start with two coins in one locker.
int *address = &coins; // Store the locker’s address, not its contents.
*address = 7; // Follow the address and replace two with seven.
printf("%d\\n", coins);`, '7'),
        c('pointer_walk', 'Pointer arithmetic', 'Moving an int pointer by one takes you to the next whole locker, not the next byte.', `int row[3] = {4, 7, 9};
int *p = row; // Point at the first locker.
p++; // Move to the second locker.
int item = *p; // Read the value at the new address.
printf("%d\\n", item);`, '7'),
        c('c_memory', 'Stack, heap & lifetime', 'A local pointer is a claim ticket. The space it claims on the heap lasts until you give it back.', `int *ticket = malloc(sizeof(int)); // Request space for one integer.
if (ticket == NULL) return 1;
*ticket = 8;
printf("%d\\n", *ticket); // Read the reserved space while it belongs to you.
free(ticket); // Give the space back. The ticket can no longer be used to read it.
ticket = NULL;`, '8', '#include <stdlib.h>'),
        c('c_structs', 'Structs & field names', 'A struct keeps several fields together like the entries on one scorecard.', `struct Score card;
card.home = 3; card.away = 2;
int before = card.home; // The home side starts with three points.
card.home++;
int after = card.home; // Change the home score without touching the away score.
printf("%d:%d\\n", after, card.away);`, '4:2', 'struct Score { int home; int away; };'),
        c('unions', 'Unions, enums & typedef', 'A union is a space reused for different kinds of data. Keep a separate label for the kind currently stored.', `Value slot;
enum Kind kind = COUNT;
slot.count = 4; // Store a count in the shared space.
if (kind == COUNT) printf("%d\\n", slot.count);
slot.letter = 'A'; // Reuse that space for a letter.
kind = LETTER;
if (kind == LETTER) printf("%c\\n", slot.letter);`, '4\nA', 'typedef union { int count; char letter; } Value;\nenum Kind { COUNT, LETTER };'),
        c('c_bit_manipulation', 'Bits & flags', 'Think of an integer as a bank of tiny switches. A mask selects the switches to change.', `int lights = 1; // Only the first light is on.
lights |= (1 << 2); // Turn on light two as well: binary 101.
lights &= ~1; // Turn off the first light, leaving binary 100.
printf("%d\\n", lights);`, '4'),
        c('c_preprocessor', 'Headers & macros', 'Before the program runs, a short label can be replaced with part of a recipe.', `int trays = 3; // Three trays are waiting.
int cups = trays * PER_TRAY; // PER_TRAY expands to four before this calculation.
printf("%d\\n", cups);`, '12', '#define PER_TRAY 4'),
        c('c_file_io', 'Files & streams', 'Borrow a handle to a virtual notebook, write a number, rewind it and read it back.', `FILE *file = fopen("note.txt", "w+");
if (!file) return 1;
int position = ftell(file); // The file is open. Its reading position starts at zero.
fprintf(file, "%d", 7);
position = ftell(file); // Writing one digit moved the position one place forward.
rewind(file);
position = ftell(file); // Rewinding brought the reading position back to zero.
int saved = 0;
fscanf(file, "%d", &saved); // Copy the saved number into a variable.
fclose(file);
printf("%d\\n", saved);`, '7'),
        c('linked_nodes', 'Linked structures', 'Each train car carries a value and a link to the next car. Follow the link rather than counting positions.', `struct Car last; last.cargo = 8; last.next = NULL;
struct Car first;
first.cargo = 3;
first.next = &last; // Link the first car to the last.
int next = first.next->cargo; // Follow the link and read the next load.
printf("%d\\n", next);`, '8', 'struct Car { int cargo; struct Car *next; };'),
        c('matrix', 'Two-dimensional arrays', 'A seating plan has rows and columns. Two indexes pick one seat.', `int seats[2][3];
seats[1][2] = 8; // Put ticket eight in row one, column two.
int ticket = seats[1][2]; // Use the same coordinates to find the ticket.
printf("%d\\n", ticket);`, '8'),
    ],
};
