using System;
using System.Collections.Generic;

using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace PersonalSite.Pages.Resume
{
    public partial class ResumeDocument
    {
        [JsonPropertyName("experience")]
        public Experience[] Experience { get; set; } = null!;

        [JsonPropertyName("education")]
        public Education[] Education { get; set; } = null!;

        [JsonPropertyName("projects")]
        public ExperienceProject[] Projects { get; set; } = [];
    }

    public partial class Experience
    {
        [JsonPropertyName("title")]
        public string Title { get; set; } = null!;

        [JsonPropertyName("consultant")]
        public bool Consultant { get; set; }

        [JsonPropertyName("employmentType")]
        public string EmploymentType { get; set; } = null!;

        [JsonPropertyName("for")]
        public string? For { get; set; }

        [JsonPropertyName("highlight")]
        public bool Highlight { get; set; }

        [JsonPropertyName("company")]
        public string Company { get; set; } = null!;

        [JsonPropertyName("companyLogo")]
        public string? CompanyLogo { get; set; }

        /// Industries in which the individual gained experience
        /// through the work performed in this role or assignment.
        /// Does not necessarily represent the employer's industry.
        /// </summary>
        [JsonPropertyName("industries")]
        public string[] Industries { get; set; } = [];

        [JsonPropertyName("link")]
        public string? Link { get; set; }

        [JsonPropertyName("location")]
        public string Location { get; set; } = null!;

        [JsonPropertyName("current")]
        public bool Current { get; set; }

        [JsonPropertyName("startDate")]
        public DateTime StartDate { get; set; }

        [JsonPropertyName("endDate")]
        public DateTime? EndDate { get; set; }

        [JsonPropertyName("description")]
        public string Description { get; set; } = null!;

        [JsonPropertyName("skills")]
        public Dictionary<string, ExperienceSkill> Skills { get; set; } = new();

        [JsonPropertyName("projects")]
        public ExperienceProject[] Projects { get; set; } = [];

        [JsonPropertyName("achievements")]
        public Achievement[] Achievements { get; set; } = [];
    }

    public partial class ExperienceSkill
    {
        /// <summary>
        /// Describes how the competency was demonstrated
        /// within this experience or project.
        /// </summary>
        [JsonPropertyName("description")]
        public string? Description { get; set; }

        /// <summary>
        /// Indicates whether the competency was central
        /// to the contribution within this context.
        /// </summary>
        [JsonPropertyName("keySkill")]
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
        public bool KeySkill { get; set; }
    }

    public partial class ExperienceProject
    {
        [JsonPropertyName("title")]
        public string Title { get; set; } = null!;

        [JsonPropertyName("type")]
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
        public ExperienceProjectType Type { get; set; }
            = ExperienceProjectType.Unspecified;

        [JsonPropertyName("openSource")]
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingDefault)]
        public bool OpenSource { get; set; }

        [JsonPropertyName("description")]
        public string? Description { get; set; }

        [JsonPropertyName("businessArea")]
        [JsonIgnore(Condition = JsonIgnoreCondition.WhenWritingNull)]
        public string? BusinessArea { get; set; }

        [JsonPropertyName("skills")]
        public Dictionary<string, ExperienceSkill> Skills { get; set; } = new();

        [JsonPropertyName("achievements")]
        public Achievement[] Achievements { get; set; } = [];

        [JsonPropertyName("portfolioId")]
        public string? PortfolioId { get; set; }

        [JsonPropertyName("id")]
        public string? Id { get; set; }

        [JsonPropertyName("subtitle")]
        public string? Subtitle { get; set; }

        [JsonPropertyName("startDate")]
        public string? StartDate { get; set; }

        [JsonPropertyName("endDate")]
        public string? EndDate { get; set; }

        [JsonPropertyName("current")]
        public bool Current { get; set; }

        [JsonPropertyName("highlight")]
        public bool Highlight { get; set; }

        [JsonPropertyName("link")]
        public string? Link { get; set; }

        [JsonPropertyName("repository")]
        public string? Repository { get; set; }

        [JsonPropertyName("logo")]
        public string? Logo { get; set; }
    }

    [JsonConverter(typeof(JsonStringEnumConverter))]
    public enum ExperienceProjectType
    {
        Unspecified = 0,
        Professional,
        Independent,
        Educational,
        Freelance,
        HiringAssessment
    }

    public partial class Achievement
    {
        [JsonPropertyName("title")]
        public string Title { get; set; } = null!;

        [JsonPropertyName("description")]
        public string? Description { get; set; }
    }

    public partial class Education
    {
        [JsonPropertyName("school")]
        public string School { get; set; } = null!;

        [JsonPropertyName("logo")]
        public string? Logo { get; set; }  = null!;

        [JsonPropertyName("location")]
        public string Location { get; set; } = null!;

        [JsonPropertyName("degree")]
        public string? Degree { get; set; }

        [JsonPropertyName("fieldOfStudy")]
        public string FieldOfStudy { get; set; } = null!;

        [JsonPropertyName("startDate")]
        public DateTime StartDate { get; set; }

        [JsonPropertyName("endDate")]
        public DateTime? EndDate { get; set; }

        [JsonPropertyName("activities")]
        public string[] Activities { get; set; } = [];

        [JsonPropertyName("description")]
        public string Description { get; set; } = null!;

        [JsonPropertyName("courses")]
        public string[] Courses { get; set; } = [];

        [JsonPropertyName("link")]
        public string? Link { get; set; }  = null!;
    }

    public partial class ResumeDocument
    {
        public static ResumeDocument FromJson(string json) => JsonSerializer.Deserialize<ResumeDocument>(json)!;
    }

    public static class Serialize
    {
        public static string ToJson(this ResumeDocument self) => JsonSerializer.Serialize(self);
    }

    public static class GroupingExtensions 
    {
        public static void Deconstruct<TKey, TValue>(this IGrouping<TKey, TValue> source, out TKey key, out IEnumerable<TValue> items) 
        {
            key = source.Key;
            items = source.AsEnumerable();
        }
    }

    public static class ExperienceExtensions 
    {
        public static DateTime GetNowDate()
        {
           return new DateTime(DateTime.Now.Year, DateTime.Now.Month, DateTime.DaysInMonth(DateTime.Now.Year, DateTime.Now.Month));
        }

        public static DateTime GetStartDate(this Experience experience)
        {
            return new DateTime(experience.StartDate.Year, experience.StartDate.Month,  1);
        }

        public static DateTime? GetEndDate(this Experience experience)
        {
            DateTime? endDate = null;

            if(experience.EndDate != null) 
            {
                var _endDate = experience.EndDate.GetValueOrDefault();
                endDate = new DateTime(_endDate.Year, _endDate.Month,  DateTime.DaysInMonth(_endDate.Year, _endDate.Month));
            }

            return endDate;     
        }
    }

    public static class EducationExtensions 
    {
        public static DateTime GetNowDate()
        {
           return new DateTime(DateTime.Now.Year, DateTime.Now.Month, DateTime.DaysInMonth(DateTime.Now.Year, DateTime.Now.Month));
        }

        public static DateTime GetStartDate(this Education education)
        {
            return new DateTime(education.StartDate.Year, education.StartDate.Month,  1);
        }

        public static DateTime? GetEndDate(this Education education)
        {
            DateTime? endDate = null;

            if(education.EndDate != null) 
            {
                var _endDate = education.EndDate.GetValueOrDefault();
                endDate = new DateTime(_endDate.Year, _endDate.Month,  DateTime.DaysInMonth(_endDate.Year, _endDate.Month));
            }

            return endDate;     
        }
    }
}