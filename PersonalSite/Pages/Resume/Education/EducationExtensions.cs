namespace PersonalSite.Pages.Resume.Education;

public static class EducationExtensions
{
    public static DateTime GetNowDate()
    {
       return new DateTime(DateTime.Now.Year, DateTime.Now.Month, DateTime.DaysInMonth(DateTime.Now.Year, DateTime.Now.Month));
    }

    public static DateTime GetStartDate(this EducationEntry education)
    {
        return new DateTime(education.StartDate.Year, education.StartDate.Month,  1);
    }

    public static DateTime? GetEndDate(this EducationEntry education)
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
