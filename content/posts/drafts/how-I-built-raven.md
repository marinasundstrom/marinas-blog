---
title: How I built Raven
subtitle: Building a compiler and designing a programming language with AI
summary: >
  I share the story of how Raven evolved from an early compiler
  experiment into a working programming language targeting .NET.
  I explore my motivations, the architectural foundations of
  the compiler, the evolution of the language design, and how
  integrating AI into my development process shaped both
  the project and the way I work.
published: 2026-12-09
author: "Marina Sundström"
tags: [Software development, Raven, Compilers, Programming languages, Language design, .NET, Roslyn, AI, AI-integrated development]
---

This article is about my journey building Raven, both as a compiler and as a programming language, and the role AI played throughout the development process.

## Background

After building my Checked Exceptions analyzer for C# using the Roslyn API and ChatGPT, I thought it was time to dust off some old code for a compiler project I had named Raven.

I had built compilers before and had long wanted to build something along the lines of the C# compiler, but for a programming language of my own. My recent experience working with the Roslyn API while developing Checked Exceptions would now come in handy, giving me a better understanding of how a modern compiler is structured and how its various components work together.

The ambition to build a compiler actually came before I had a clear vision for the language itself. However, I already had some ideas about aspects of C# that I wanted to improve upon and alternative approaches to language design that I wanted to explore. Given my background and familiarity with the .NET ecosystem, targeting the .NET platform was a natural choice.

---

It all started with modeling a syntax tree with nodes, tokens, trivia. As I mentioned, I already had some code that I built upon. My knowledge about how Roslyn worked internally was basic. I got a lot explained to me by ChatGPT, even got code presented to me that I integrated manually into the codebase.

An implementation detail is that there is an internal syntax tree structure, so called Green Tree, which contains the actual. The outer tree is a public facade knows about the parent relationship and can resolve the actual source location. So for every syntax node there are two versions, the Green and the Red node. You as a consumer 

I built PrettySyntaxTreePrinter as a way to debug syntax trees. It printed the hierarchy of nodes and tokens and their text spans and calculated source locations - lines and columns. A common issues was that 

Quite early I had and end-to-end pipeline covering all the phases of compilation that I could improve upon. That is how I like to work.