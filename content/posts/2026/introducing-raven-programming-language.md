---
title: Introducing Raven
subtitle: A modern programming language for .NET
summary: >
  An introduction to Raven, a modern, function-oriented
  programming language for .NET. We explore its approach
  to functions, type inference, pattern matching, error
  handling, and macros.
published: 2026-12-07
author: "Marina Sundström"
image: /assets/raven2.png
social_image: /assets/raven-banner.png
social_image_alt: Raven 
tags: [Software development, Programming languages, Projects, .NET, Raven]
---

In this article, I'm going to introduce you to Raven, a modern, general-purpose programming language for .NET.

[Raven](https://marinasundstrom.github.io/raven/) is a multi-paradigm, function-oriented language that combines ideas from functional and object-oriented programming. It aims to make expressing behaviour, modelling data, and handling different outcomes feel natural, while remaining part of the .NET ecosystem.

Raven is a personal project that I have been working on for the past two years. During this time, I have invested considerable effort into researching and understanding compiler design, programming language theory, and the challenges involved in building a modern programming language.

This is not my first attempt at building a compiler, but it is by far the most advanced one I have worked on.

I also want to acknowledge the significant role that AI has played throughout the development of Raven. I would not have come this far without it. It has helped me acquire knowledge, explore ideas, and tackle the complexity involved in building a compiler of this scale.

The Raven compiler is architecturally inspired by Roslyn, the .NET compiler platform behind the C# and Visual Basic compilers. Rather than treating the compiler as a black box that takes source code and produces an executable, Raven exposes its compiler as a service, providing programmatic access to the syntax and semantics of a program.

This architecture provides a common foundation for tooling and language extensibility, including code analysers, macros, and a language server that enables editor integration.

The ambition is therefore not just to build a programming language and a compiler, but to establish a foundation upon which an ecosystem of developer tools can be built.

There is also a personal aspect to this project. Building Raven has been, and continues to be, a fun and rewarding experience that gives me a sense of purpose through working towards a long-term goal.

I intend to write a separate article about the process of designing and implementing the language, the architectural decisions I have made, how I have used AI, and what I have learned along the way.

Our focus here, however, is the language itself.

> This article assumes some familiarity with programming, particularly with C# and .NET. Rather than covering every feature of Raven, we will explore the concepts that characterise its style of programming.

## Why Raven?

A reasonable question to ask is why we need another programming language for .NET when we already have C# and F#.

While Raven shares many capabilities with C#, it encourages a different style of programming. Drawing inspiration from functional programming languages, Raven provides alternative ways of expressing behaviour, modelling data, and structuring control flow, while retaining the flexibility of object-oriented and imperative programming.

Some of the concepts found in Raven have also been explored as potential additions to C#. Others, such as macros, offer possibilities for extending the language itself.

Rather than introducing an entirely unfamiliar programming model, Raven builds upon the existing .NET ecosystem and explores how we can express programs differently within it.

The following examples should give you a sense of what that looks like in practice.

Without further ado, let's dive into Raven.

## Hello, World!

Here's the canonical _Hello World_ in Raven:

```raven
import System.Console.*

func Main() {
    WriteLine("Hello, World!")
}
```

There are some observations to make:

* We import static members from `Console`.
* Functions can be declared at top-level and reside in namespaces. This means there is no need for utility classes.
* Newlines delimit statements by default, but semicolons can be used to separate multiple statements on the same line.
* Return type is omitted and interpreted as writing `-> ()` meaning `unit` (using Raven's stand-in for `void`).

## Declaring variables

`let` introduces an immutable binding, meaning that the variable cannot be reassigned after initialisation.

```raven
 // Immutable variable with inferred type String
let item = "Foo"

// Explicitly typed immutable variable
let item2: byte = 42

item = "Bar" // Not allowed since binding is immutable
```

Use `var` when you want a variable to be re-assignable:

```raven
var item = "foo"
var item2: double = 42

item = "bar" // Allowed because binding is mutable
```

## Function-oriented programming

Raven is a function-oriented language. While it supports object-oriented programming, functions are first-class building blocks of a program and do not have to belong to a type.

Functions can be declared as members of a namespace, alongside classes and other types.

```raven
namespace Greeter

func Greet(name: string) -> string {
    "Hello, $name!"
}
```

The function can then be brought into scope by importing the members of its namespace:

```raven
import System.Console.*
import Greeter.*

func Main() {
    WriteLine(Greet("World"))
}
```

The wildcard (`.*`) imports the members of a namespace or the static members of a type into the current scope.

This means that we don't need to introduce classes simply to group related functions. Namespaces already provide a mechanism for organising them.

### Expressions and return values

You may have noticed that the `Greet` function does not contain a `return` statement.

Raven is an expression-oriented language. The final expression in a function body can serve as its return value, without requiring an explicit `return` statement.

```raven
func Double(value: int) -> int {
    value * 2
}
```

An explicit `return` statement can still be used, particularly when we want to return early from a function.

This allows us to express simple operations concisely while retaining the flexibility of traditional imperative control flow.

### Functions as values

Functions are also values in Raven. They can be assigned to variables, passed as arguments to other functions, and returned from functions.

This allows us to express behaviour independently of the types that represent our data, and to compose more complex operations from smaller functions.

Rather than requiring everything to be modelled as an object, Raven lets us choose the abstraction that best represents the problem we are solving.

```raven
import System.Console.*

func Apply(value: int, transform: (int) -> int) -> int {
    transform(value)
}

func Double(value: int) -> int {
    value * 2
}

func Main() {
    let result = Apply(21, Double)
    WriteLine(result)
}
```

## Results and error handling

Raven encourages the use of the `Result<T, E>` union type to represent the outcome of an operation that can either succeed or fail. `T` represents the type of the successful value, while `E` represents the type of the error.

By representing failure as a value, we make the possibility of failure an explicit part of a function's signature.

We can then use pattern matching to handle both outcomes:

```raven
import System.Console.*

let result = Test(2)

match result {
    Ok(let value) => WriteLine(value)
    Failure(let error) => {
        WriteLine(error)
    }
}

func Test(x: int) -> Result<int, string> {
    if x > 2 {
        return Ok(42)
    }
    Failure("Failed")
}
```

### Success without a meaningful value

Sometimes an operation can succeed or fail without producing a meaningful value on success.

In these situations, we can use `()` (the `unit` type) as the successful value type in a `Result`.

```raven
func ValidateAge(age: int) -> Result<(), string> {
    if age < 18 {
        return Failure("Must be at least 18 years old")
    }

    Ok(())
}
```

Unlike `void`, `unit` is an actual type with a single value, represented by `()`. This allows it to be used as a generic type argument.

Since there is only one possible value of `unit`, we can omit it and simply write `Ok`:

```raven
func ValidateAge(age: int) -> Result<(), string> {
    if age < 18 {
        return Failure("Must be at least 18 years old")
    }

    Ok
}
```

When handling the result, we are only interested in whether the operation succeeded or failed:

```raven
match ValidateAge(21) {
    Ok => WriteLine("Validation succeeded")
    Failure(let error) => WriteLine(error)
}
```

This allows us to represent the outcome of an operation independently of whether it produces any meaningful data.

### Continuing on success

Sometimes we are only interested in continuing execution if an operation produces a particular outcome.

Using the `let ... else` construct, we can attempt to match a value against a pattern and bind the values extracted from it. If the pattern does not match, execution is directed to the `else` block.

```raven
import System.Console.*

func Main() {
    let Ok(value) = Test(3) else {
        return
    }

    WriteLine(value)
}
```

The important rule is that the `else` block must not allow execution to continue past the declaration. It must, for instance, return from the enclosing function, throw an exception, or terminate the program.

This guarantees that the variables introduced by the pattern are available whenever execution continues beyond the declaration.

It also allows us to handle unwanted outcomes early, perform any necessary cleanup, and keep the successful execution path free from unnecessary nesting.

Although Raven encourages representing expected failures through result types, it remains a .NET language and supports throwing and catching exceptions. The two approaches coexist, allowing us to choose the error-handling mechanism appropriate to the situation.

### Propagating errors

Sometimes we don't want to handle a failure at the point where it occurs. Instead, we want to propagate it to the caller of the enclosing function.

Raven provides the `?` operator for this purpose. When applied to a result, it extracts the successful value or causes the enclosing function to return early with the failure.

```raven
func Calculate(x: int) -> Result<int, string> {
    let value = Test(x)?
    Ok(value * 2)
}
```

If `Test` returns `Ok`, the successful value is extracted and assigned to `value`, and execution continues. If it returns `Failure`, the failure is propagated to the caller of `Calculate`.

Conceptually, this is equivalent to writing:

```raven
func Calculate(x: int) -> Result<int, string> {
    match Test(x) {
        Ok(let value) => Ok(value * 2)
        Failure(let error) => Failure(error)
    }
}
```

The propagation operator becomes particularly useful when composing multiple operations that can fail.

```raven
func ProcessOrder(request: OrderRequest) -> Result<Order, OrderError> {
    let customer = FindCustomer(request.CustomerId)?
    let order = CreateOrder(customer, request)?
    let savedOrder = SaveOrder(order)?

    Ok(savedOrder)
}
```

Each operation must succeed for execution to continue to the next. If any of the operations fails, the function returns early with the corresponding failure.

This allows us to express a sequence of potentially failing operations without introducing nested control flow or repeatedly writing code to handle and propagate errors.

Unlike throwing an exception, the possibility of failure remains visible in the function's return type. The caller can then decide whether to handle the failure explicitly or propagate it further.

## Modelling optionality

Not every operation that fails to produce a value should be considered an error. Sometimes the absence of a value is simply a valid outcome.

While `Result<T, E>` represents the outcome of an operation that can succeed or fail, `Optional<T>` represents a value that may or may not be present.

```raven
func FindCapital(country: string) -> Optional<string> {
    match country {
        "Sweden" => Some("Stockholm")
        "Denmark" => Some("Copenhagen")
        "Norway" => Some("Oslo")
        _ => None
    }
}
```

An optional value can be inspected using pattern matching, just as we did with results.

```raven
let maybeCapital = FindCapital("Norway")

match maybeCapital {
    Some(let capital) => WriteLine(capital)
    None => WriteLine("No value")
}
```

We can also use the familiar `let ... else` construct when we only want to continue execution if a value is present.

```raven
let Some(value) = maybeCapital else {
    return
}

WriteLine(value)
```

Notice that we are not introducing a new control-flow mechanism specifically for optional values. We are reusing the same pattern-matching capabilities that we previously used for error handling.

This is an important aspect of Raven's design: language features are intended to work together rather than introduce separate mechanisms for every situation.

### Nullability and .NET interoperability

Being a .NET language, Raven also supports nullable types. However, Raven takes a more explicit approach to nullability, making the potential absence of a value part of the type system.

```raven
import System.Console.*

let input: string? = ReadLine()

if let text: string = input {
    WriteLine("Length: ${text.Length}")
}
```

This is particularly important when interoperating with existing .NET libraries, where `null` is commonly used to represent the absence of a value.

While `Optional<T>` provides an explicit representation of optionality through the `Some` and `None` cases, nullable types provide a way to represent and work with `null` directly.

Raven does not aim to eliminate `null` from the .NET ecosystem. Instead, it encourages developers to be explicit about where a value may be absent and how that absence is handled.

Both mechanisms coexist, allowing developers to take advantage of Raven's approach to optionality while maintaining interoperability with existing .NET code.

## Adapting existing .NET APIs

Raven also provides compatibility features that adapt certain existing .NET APIs to its programming model.

For selected types, familiar methods such as `Parse`, `TryParse` and `TryGet` are remapped to methods that return `Result<T, E>` or `Optional<T>`.

This allows us to work with these APIs without relying on thrown exceptions, boolean return values and output parameters to represent their expected outcomes.

```raven
let Ok(number) = int.Parse("42") else {
    return
}

WriteLine(number)
```

Where an operation can fail with different types of exceptions, Raven uses ad hoc unions to represent the possible errors.

For instance, the adapted `int.Parse` method returns a value of the following type:

```raven
Result<int, FormatException | OverflowException>
```

> Where an operation can fail with different types of exceptions, Raven uses ad hoc unions (`T1 | T2`) to represent the possible errors. We will explore these unions in more detail later in the article.

We can then use pattern matching to distinguish between the different kinds of failure:

```raven
match int.Parse("abc") {
    Ok(let number) => WriteLine(number)
    Failure(let error) => {
        match error {
            FormatException => WriteLine("Invalid number format")
            OverflowException => WriteLine("Number is out of range")
        }
    }
}
```

The exceptions remain ordinary .NET exception objects, but instead of being thrown, they are returned as values. Since the possible errors are represented by a union, the compiler can also perform exhaustiveness checking.

These adaptations make existing .NET APIs fit naturally into the result-oriented programming style we have explored throughout this article.

## Modelling with unions

You have already seen the `Result<T, E>` and `Optional<T>` union types, but you can also define your own unions.

Discriminated unions are a form of algebraic data type (ADT), more specifically known as sum types. They allow us to model a value as one of several alternatives, each potentially carrying its own data.

Unions are useful when inheritance is either unavailable or not the appropriate way to model something.

Raven provides a convenient way to declare a union along with its cases:

```raven
union PaymentMethod {
    case Card(lastFourDigits: string)
    case Invoice(reference: string)
    case Cash
}

func Describe(method: PaymentMethod) -> string {
    match method {
        Card(let digits) => "Card ending in $digits"
        Invoice(let reference) => "Invoice $reference"
        Cash => "Cash payment"
    }
}
```

Since the union defines a fixed set of cases, the compiler can determine whether a match expression is exhaustive — that is, whether all possible cases are covered by its patterns.

If we add another case to the union, the compiler can detect where it has not been accounted for.

Exhaustiveness checking is not exclusive to unions. Raven also performs this analysis when matching against enum types.

Each case can carry its own data, or simply represent a particular state, as in the case of `Cash`.

You can also define a union using existing types:

```raven
union Animal(Dog | Cat | Bird)

// The case types as separate types
record Dog(name: string)
record Cat(name: string)
record Bird(name: string, canFly: bool)

func Describe(animal: Animal) -> string {
    match animal {
        Dog(let name) => "$name is a dog"
        Cat(let name) => "$name is a cat"
        Bird(let name, true) => "$name is a flying bird"
        Bird(let name, false) => "$name is a flightless bird"
    }
}
```

In this form, the union is composed of types that have been defined independently.

While a sum type represents a choice between alternatives, a product type represents a combination of values. Records are an example of product types.

By combining sum types and product types, we can model more complex data structures and domain concepts.

### Members of unions

Both forms of union declarations support defining members, just like other types in Raven.

Instead of defining `Describe` as a separate function, we can make it an instance member of the union itself:

```raven
union Animal(Dog | Cat | Bird) {
    func Describe() -> string {
        match self {
            Dog(let name) => "$name is a dog"
            Cat(let name) => "$name is a cat"
            Bird(let name, true) => "$name is a flying bird"
            Bird(let name, false) => "$name is a flightless bird"
        }
    }
}

record Dog(name: string)
record Cat(name: string)
record Bird(name: string, canFly: bool)

let animal: Animal = Dog("Max")

WriteLine(animal.Describe())
```

This allows us to associate common behaviour with a union without introducing a class hierarchy.

### Ad hoc unions

Sometimes we want to express that a value can be of several different types without having to declare a named union.

Raven allows us to express such unions directly using the `|` syntax:

```raven
func Describe(value: int | string) -> string {
    match value {
        int number => "Number: $number"
        string text => "Text: $text"
    }
}

WriteLine(Describe(42))
WriteLine(Describe("Hello"))
```

These are referred to as ad hoc unions.

Under the hood, ad hoc unions map to the generic union types provided by `Raven.Core`, such as `Union<T1, T2>` and `Union<T1, T2, T3>`. In the example above, `int | string` maps to `Union<int, string>`.

Just like with named unions, the compiler performs exhaustiveness checking when matching against an ad hoc union.

## Modelling with records

We have already seen records being used to define the constituent types of a union.

Records are particularly useful when modelling data where the represented values determine equality.

```raven
record Person(Name: string, Age: int)

let alice = Person("Alice", 32)
let anotherAlice = Person("Alice", 32)

WriteLine(alice == anotherAlice) // true
```

Raven supports both `record class` and `record struct`, allowing us to choose between reference-type and value-type semantics while retaining structural equality.

### Classes and object-oriented programming

Classes are still a valid way of modelling concepts in Raven, particularly when we want to represent objects with identity, state and behaviour.

```raven
class Counter(var Count: int) {
    func Increment() {
        Count = Count + 1
    }
}

let counter = Counter(0)

counter.Increment()
counter.Increment()

WriteLine(counter.Count) // 2
```

Notice that although `counter` is an immutable binding, the object itself can still be mutated.

Raven supports traditional object-oriented concepts such as inheritance, interfaces and polymorphism. Being function-oriented does not mean that we have to abandon object-oriented programming.

## Patterns and deconstruction

Throughout this article, we have been using patterns to inspect values and extract data from them.

Patterns are not exclusive to unions or `match` expressions. They are a general-purpose mechanism for working with structured data in Raven.

### Deconstruction

Records can be deconstructed into their constituent values:

```raven
record Person(Name: string, Age: int)

let person = Person("Alice", 32)

let (name, age) = person

WriteLine("$name is $age years old")
```

The same syntax can be used to deconstruct tuples:

```raven
let coordinates = (10, 20)

let (x, y) = coordinates
```

Deconstruction in Raven builds upon the existing .NET convention of providing a `Deconstruct` method.

Records and union cases automatically implement this contract, but any type can participate by providing a compatible `Deconstruct` method.

This also means that existing .NET types that follow this convention can be used in deconstruction and positional patterns in Raven.

### Matching against patterns

Patterns can both test values and introduce new bindings.

```raven
func Describe(person: Person) -> string {
    match person {
        Person("Alice", let age) => "Alice is $age years old"
        Person(let name, 0) => "$name is a newborn"
        Person(let name, let age) => "$name is $age years old"
    }
}
```

Here we combine constant patterns with binding patterns within a positional pattern.

Patterns can also be used in conditional bindings:

```raven
if let Person("Alice", age) = person {
    WriteLine("Alice is $age years old")
}
```

Unlike `let ... else`, which requires the alternative branch to terminate, a conditional binding introduces variables that are available within the successful branch.

Raven also supports the `is` expression for testing whether a value matches a pattern. However, conditional bindings are the preferred form when the intention is to match and extract values.

## Working with collections

Being a .NET language, Raven supports LINQ for querying and transforming collections.

```raven
import System.Console.*
import System.Linq.*

let numbers = [1, 2, 3, 4, 5, 6]

let doubledEvenNumbers = numbers
    .Where(x => x % 2 == 0)
    .Select(x => x * 2)

for number in doubledEvenNumbers {
    WriteLine(number)
}
```

Here we use lambda expressions to pass functions directly to the LINQ methods. The parameter and return types of the lambdas are inferred from the context.

### Optionality and results in LINQ

Raven extends the existing LINQ API with operations that return `Optional<T>` and `Result<T, E>`.

For instance, instead of using `FirstOrDefault`, we can use `FirstOrNone` to explicitly represent whether an element was found.

```raven
let numbers = [1, 2, 3, 4, 5, 6]

let result = numbers.FirstOrNone(x => x > 3)

match result {
    Some(let number) => WriteLine(number)
    None => WriteLine("No matching number")
}
```

If the absence of a matching element should instead be considered a failure, we can use `FirstOrError` and provide a function that produces the error value.

```raven
func FindNumber(numbers: int[]) -> Result<int, string> {
    numbers.FirstOrError(
        x => x > 3,
        () => "No matching number"
    )
}
```

Since these operations return the same union types we have already encountered, we can use pattern matching, conditional bindings and propagation to handle their outcomes.

## Extending the language with macros

One of the more ambitious features of Raven is its support for macros.

Macros are programs that execute at compile time and produce syntax that becomes part of the program being compiled. Unlike ordinary functions, macros can operate on the syntax of a program rather than just its values.

The `Raven.Macros` library provides a collection of macros written in Raven itself. These include macros for compile-time computations, embedding file contents, generating code, modelling errors, and expressing JSON and XML literals.

Developers can also define their own macros and distribute them as libraries.

### Freestanding macros

A freestanding macro is invoked using the `!` syntax.

For instance, the `Raven.Macros` library provides a macro for embedding the contents of a file into a program at compile time:

```raven
import Raven.Macros.*

let content = embedFileContent!("message.txt")
```

The file is read during compilation rather than when the program is executed.

### Attached macros

Macros can also be attached to declarations using an attribute-like syntax:

```raven
#[Observable]
public var Name: string
```

An attached macro can transform the declaration it is applied to and introduce additional members. An observable property macro can, for instance, generate the infrastructure necessary for property change notifications.

### Domain-specific syntax

Perhaps the most interesting aspect of macros is the ability to introduce domain-specific languages (DSLs).

One working example of this in Raven is an experimental implementation for declaring Blazor components using macros:

```raven
public component! Greeting(Name: string = "") {
    markup! {
        <h1>Hello {Name}</h1>
    }
}
```

The `component!` macro generates a Blazor component class, while the `markup!` macro translates the HTML-like syntax into a Blazor render fragment.

Neither `component` nor `markup` is a built-in keyword of the Raven language. These constructs are provided by a macro library.

Macros can interpret their own syntax within the boundaries of an invocation and expand it into ordinary Raven code, which is subsequently analysed and type-checked by the compiler.

The compiler architecture also allows macros to integrate with language services, providing features such as syntax highlighting, diagnostics, completion and navigation within domain-specific constructs.

You can explore the implementation in the [HTML component macro showcase](https://marinasundstrom.github.io/raven/showcases/html-components.html) or see the generated components running in the [live Blazor WebAssembly demonstration](https://marinasundstrom.github.io/raven/experiments/html-macro/).

Macros are currently an experimental feature of Raven, but they open up interesting possibilities for extending the language without modifying the compiler itself.

### Further reading

* [Raven.Macros library reference](https://marinasundstrom.github.io/raven/libraries/raven-macros/Raven/Macros/index.html)
* [Macro language specification](https://marinasundstrom.github.io/raven/lang/spec/macros.html)

## Beyond what we've covered

The purpose of this article has been to introduce Raven's style of programming rather than provide a comprehensive overview of the language.

Being a general-purpose language for .NET, Raven also supports many of the familiar concepts and capabilities found in C#, including:

* Classes, structs, interfaces and inheritance
* Generics and generic constraints
* Properties, indexers and events
* Operator overloading
* Extension members
* Lambda expressions and closures
* Tuples, arrays and collections
* LINQ and expression trees
* Asynchronous programming with `async` and `await`
* Exception handling
* Attributes
* Interoperability with existing .NET libraries

Although Raven introduces its own ways of expressing certain concepts, much of the knowledge that developers already have about .NET remains applicable.

The intention is not to reinvent the entire programming model of .NET, but to build upon it while providing alternative ways of expressing programs.

### Working with the .NET ecosystem

As part of the development of Raven, we maintain a collection of samples that are used to exercise the compiler and its interoperability with existing .NET frameworks and libraries.

These range from small examples targeting individual language features to more substantial applications.

Some examples include:

* [ASP.NET Core Minimal API](https://github.com/marinasundstrom/raven/tree/main/samples/projects/aspnet-minimal-api) – A pet-shelter API demonstrating unions as request and response types, JSON serialization, OpenAPI and asynchronous streaming.
* [Entity Framework Core](https://github.com/marinasundstrom/raven/tree/main/samples/projects/efcore-expression-trees) – Exercising expression trees and LINQ queries.
* [Vehicle Costs API](https://github.com/marinasundstrom/raven/tree/main/samples/projects/efcore-vehicle-costs) – An application combining ASP.NET Core, Entity Framework Core, PostgreSQL and domain modelling with unions.

These projects help us identify shortcomings in the compiler that might not become apparent when testing individual language features in isolation.

The complete collection is available in the [samples directory on GitHub](https://github.com/marinasundstrom/raven/tree/main/samples).

## Where Raven is today

Raven is currently in its bootstrapping phase. We are using AI-assisted development to rewrite the compiler, which was originally written in C#, in Raven itself.

This is not simply a matter of translating the compiler from one programming language to another. It is also an opportunity to put Raven to the test by using it to develop a substantial piece of software.

Although the language is already functional, there are aspects of the compiler that received less attention during its initial development. Throughout the bootstrapping process, we are identifying and addressing these shortcomings.

Part of this work involves ensuring that Raven's behaviour aligns with that of C# and the wider .NET ecosystem in areas where such compatibility is intended. Where we encounter discrepancies, we investigate them and make the necessary adjustments to the compiler.

The goal is not necessarily to replicate C# semantics in every respect. Raven is its own language, with its own design decisions. However, where we intend to share semantics with C#, we want that behaviour to be consistent.

Bootstrapping is therefore both a milestone in the development of Raven and a means of improving the language and its compiler.

### A note on the name

Some people have pointed out that the name Raven is already associated with other software projects, most notably RavenDB. There are also other programming languages and frameworks that share the name.

I am aware of these overlaps. While these projects serve different purposes, I recognise that sharing a name can sometimes cause confusion.

Raven is the name I have chosen for this project, but I am not fundamentally attached to it. If a more suitable and distinctive name emerges in the future, I am open to changing it.

For now, however, Raven is the name of the language.

## Explore Raven

If you are interested in learning more about Raven, the official website provides documentation, a language reference, API documentation, and instructions for getting started.

You can also experiment with Raven directly in your browser using the interactive playground, without having to install the SDK.

* [Raven – Official website](https://marinasundstrom.github.io/raven/index.html)
* [Raven Playground](https://marinasundstrom.github.io/raven/playground/)
* [Raven on GitHub](https://github.com/marinasundstrom/raven)
* [Sample projects](https://github.com/marinasundstrom/raven/tree/main/samples)

Keep in mind that Raven is still in preview and that the language, compiler and tooling continue to evolve.