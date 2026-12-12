---
title: "Hello, World!"
summary: >
  The first post on my blog, marking the beginning of my writing
  journey with a simple welcome message and a C# code sample.
topics: [Career and personal experiences]
tags: [C#]
published: 2018-09-24
---

Welcome to my blog!

## Code sample

```csharp
public class MovieRepository
{
    public IReadOnlyList<Movie> Find(
        DateTime? maxReleaseDate = null, 
        double minRating = 0, 
        string genre = null)
    {
        /* ... */
    }
}
```