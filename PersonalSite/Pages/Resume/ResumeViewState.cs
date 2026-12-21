using PersonalSite.Pages.Resume.Projects;
using PersonalSite.Pages.Resume.Skills;

namespace PersonalSite.Pages.Resume;

// Keep the layout that the saved scroll offset belongs to for this browser tab.
internal sealed class ResumeViewState
{
    private bool _skillsExpanded = false;

    public ExperienceMode ExperienceView { get; set; }
    public bool ShowAllRoles { get; set; }
    public ExperienceProjectType? IndividualProjectType { get; set; }
    public bool HighlightedProjectsFirst { get; set; }
    public ProjectMode ProjectView { get; set; }
    public HashSet<(ProjectMode View, ExperienceProjectType Type)> ExpandedProjectGroups { get; } = [];
    // Previously opened entries need their nested details in place before scroll restoration.
    public HashSet<string> LoadedDetails { get; } = [];
    public SkillCatalog? Catalog { get; set; }
    public bool ShowStacks { get; set; }
    public bool SkillsExpanded 
    { 
        get => _skillsExpanded; 
        set {
             _skillsExpanded = value;
            StateChanged?.Invoke(this, EventArgs.Empty);
        }
    }
    public SkillSortMode SortMode { get; set; }
    public string TimelineUrl { get; set; } = Timeline.TimelinePage.CanonicalPath;

    public event EventHandler StateChanged;
}

internal enum ExperienceMode { Selected, Concrete, Employments }

internal enum ProjectMode { Selected, Work, Individual }
