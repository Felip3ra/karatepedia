using Karatepedia.Domain.Organizations;

namespace Karatepedia.UnitTests.Domain;

public sealed class OrganizationTests
{
    private static readonly DateOnly Today = new(2026, 12, 18);

    internal static RankData Rank(string name, string grade, params string[] katas) =>
        new(name, grade, "#2563eb", null, katas, [], null, null, []);

    internal static Organization NewOrganization() =>
        Organization.Create("Associação Teste", "abt", null, "sensei", "Sensei", Today).Value;

    [Fact]
    public void Creator_is_the_responsible_and_acronym_is_the_slug()
    {
        var org = NewOrganization();

        Assert.Equal("abt", org.Slug.Value);
        Assert.Equal("ABT", org.Acronym);
        Assert.Equal(OrganizationRole.Responsible, org.RoleOf("sensei"));
    }

    [Fact]
    public void Details_can_change_but_the_slug_stays()
    {
        var org = NewOrganization();

        Assert.True(org.UpdateDetails("  Academia Teste  ", "act", "  Dojo central  ").IsSuccess);
        Assert.Equal("Academia Teste", org.Name);
        Assert.Equal("ACT", org.Acronym);
        Assert.Equal("Dojo central", org.Description);
        Assert.Equal("abt", org.Slug.Value);

        Assert.True(org.UpdateDetails("Academia Teste", "ACT", " ").IsSuccess);
        Assert.Null(org.Description);
        Assert.Equal(OrganizationErrors.NameRequired, org.UpdateDetails(" ", "ACT", null).Error);
    }

    [Fact]
    public void The_last_responsible_cannot_leave_or_be_demoted()
    {
        var org = NewOrganization();
        var sensei = org.MemberFor("sensei")!;

        Assert.Equal(OrganizationErrors.LastResponsible, org.RemoveMember(sensei.Id).Error);
        Assert.Equal(OrganizationErrors.LastResponsible, org.SetRole(sensei.Id, OrganizationRole.Member).Error);

        var other = org.AddMember("assistente", "Assistente", OrganizationRole.Responsible, Today).Value;
        Assert.True(org.SetRole(sensei.Id, OrganizationRole.Member).IsSuccess);
        Assert.Equal(OrganizationErrors.LastResponsible, org.RemoveMember(other.Id).Error);
    }

    [Fact]
    public void A_person_joins_only_once()
    {
        var org = NewOrganization();
        org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today);

        Assert.Equal(OrganizationErrors.AlreadyMember, org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today).Error);
    }

    [Fact]
    public void Passing_an_exam_sets_the_current_rank_but_failing_does_not()
    {
        var org = NewOrganization();
        var blue = org.SaveRank(null, Rank("Faixa azul", "7º kyu", "heian-shodan")).Value;
        var yellow = org.SaveRank(null, Rank("Faixa amarela", "6º kyu", "heian-nidan")).Value;
        var aluno = org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today).Value;

        org.RecordExam(aluno.Id, blue.Id, Today.AddMonths(-6), passed: true, null, "Sensei", Today);
        org.RecordExam(aluno.Id, yellow.Id, Today, passed: false, "Repetir Heian Nidan", "Sensei", Today);

        Assert.Equal(blue.Id, aluno.CurrentRankId);
        Assert.Equal(2, aluno.Exams.Count);
        Assert.Equal(yellow.Id, aluno.Exams[0].RankId);
    }

    [Fact]
    public void Exams_must_be_on_a_rank_of_the_program_and_not_in_the_future()
    {
        var org = NewOrganization();
        var blue = org.SaveRank(null, Rank("Faixa azul", "7º kyu")).Value;
        var aluno = org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today).Value;

        Assert.Equal(OrganizationErrors.RankNotFound, org.RecordExam(aluno.Id, Guid.NewGuid(), Today, true, null, "S", Today).Error);
        Assert.Equal(OrganizationErrors.FutureExam, org.RecordExam(aluno.Id, blue.Id, Today.AddDays(1), true, null, "S", Today).Error);
    }

    [Fact]
    public void The_sheet_suggests_passing_only_without_insufficient_items()
    {
        Assert.Null(ExamEvaluation.SuggestedResult([]));
        Assert.True(ExamEvaluation.SuggestedResult([ExamScore.Fair, ExamScore.Excellent]));
        Assert.False(ExamEvaluation.SuggestedResult([ExamScore.Good, ExamScore.Insufficient]));
    }

    [Fact]
    public void An_exam_keeps_its_sheet_in_order_and_rejects_unnamed_items()
    {
        var org = NewOrganization();
        var blue = org.SaveRank(null, Rank("Faixa azul", "7º kyu", "heian-shodan")).Value;
        var aluno = org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today).Value;

        var invalid = org.RecordExam(aluno.Id, blue.Id, Today, true, null, "Sensei", Today,
            [new ExamItemData(ExamSection.Kata, " ", ExamScore.Good)]);
        Assert.Equal(OrganizationErrors.InvalidExamItem, invalid.Error);
        Assert.Empty(aluno.Exams);

        org.RecordExam(aluno.Id, blue.Id, Today, true, null, "Sensei", Today,
        [
            new ExamItemData(ExamSection.Kihon, " Oi-zuki ", ExamScore.Excellent, "  "),
            new ExamItemData(ExamSection.Kata, "Heian Shodan", ExamScore.Fair, "Embusen saiu da linha"),
        ]);

        var items = Assert.Single(aluno.Exams).Items;
        Assert.Equal(["Oi-zuki", "Heian Shodan"], items.Select(i => i.Item));
        Assert.Null(items[0].Comment);
        Assert.Equal("Embusen saiu da linha", items[1].Comment);
    }

    [Fact]
    public void Removing_or_correcting_an_exam_recomputes_the_current_rank()
    {
        var org = NewOrganization();
        var blue = org.SaveRank(null, Rank("Faixa azul", "7º kyu")).Value;
        var yellow = org.SaveRank(null, Rank("Faixa amarela", "6º kyu")).Value;
        var aluno = org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today).Value;
        org.RecordExam(aluno.Id, blue.Id, Today.AddMonths(-6), true, null, "Sensei", Today);
        org.RecordExam(aluno.Id, yellow.Id, Today, true, null, "Sensei", Today);
        var wrong = aluno.Exams.First(e => e.RankId == yellow.Id);

        Assert.True(org.CorrectExam(aluno.Id, wrong.Id, yellow.Id, Today, false, "Kata incompleta", "Sensei", Today,
            [new ExamItemData(ExamSection.Kata, "Heian Nidan", ExamScore.Insufficient)]).IsSuccess);
        Assert.Equal(blue.Id, aluno.CurrentRankId);
        var corrected = aluno.Exams.First(e => e.RankId == yellow.Id);
        Assert.False(corrected.Passed);
        Assert.Single(corrected.Items);

        Assert.True(org.RemoveExam(aluno.Id, corrected.Id).IsSuccess);
        Assert.True(org.RemoveExam(aluno.Id, aluno.Exams.Single().Id).IsSuccess);
        Assert.Null(aluno.CurrentRankId);
        Assert.Equal(OrganizationErrors.ExamNotFound, org.RemoveExam(aluno.Id, Guid.NewGuid()).Error);
    }

    [Fact]
    public void Removing_an_exam_keeps_a_rank_set_by_hand()
    {
        var org = NewOrganization();
        var blue = org.SaveRank(null, Rank("Faixa azul", "7º kyu")).Value;
        var yellow = org.SaveRank(null, Rank("Faixa amarela", "6º kyu")).Value;
        var aluno = org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today).Value;
        org.SetCurrentRank(aluno.Id, yellow.Id);
        org.RecordExam(aluno.Id, blue.Id, Today, false, null, "Sensei", Today);

        org.RemoveExam(aluno.Id, aluno.Exams.Single().Id);

        Assert.Equal(yellow.Id, aluno.CurrentRankId);
    }

    [Fact]
    public void Next_exam_counts_the_minimum_time_since_the_last_passed_exam()
    {
        var org = NewOrganization();
        var white = org.SaveRank(null, Rank("Faixa branca", "8º kyu") with { MinMonths = 2 }).Value;
        var blue = org.SaveRank(null, Rank("Faixa azul", "7º kyu") with { MinMonths = 3 }).Value;
        var aluno = org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today).Value;

        var first = org.NextExamFor(aluno)!;
        Assert.Equal((white.Id, Today.AddMonths(2)), (first.NextRankId, first.EligibleFrom));
        Assert.False(first.IsEligibleOn(Today));

        org.RecordExam(aluno.Id, white.Id, Today.AddMonths(-4), true, null, "Sensei", Today);
        var second = org.NextExamFor(aluno)!;
        Assert.Equal(blue.Id, second.NextRankId);
        Assert.Equal(Today.AddMonths(-1), second.EligibleFrom);
        Assert.True(second.IsEligibleOn(Today));

        org.RecordExam(aluno.Id, blue.Id, Today, true, null, "Sensei", Today);
        Assert.Null(org.NextExamFor(aluno));
    }

    [Theory]
    [InlineData("Mínimo de 2 meses de treino", 2)]
    [InlineData("Mínimo de 3 meses de treino (até 12 anos)", 3)]
    [InlineData("1 ano na faixa anterior", 12)]
    [InlineData("Sem prazo", null)]
    public void Import_reads_the_minimum_time_from_old_requirements(string text, int? months) =>
        Assert.Equal(months, Karatepedia.Application.Features.Organizations.ImportProgramHandler.MinMonthsFrom(text));

    [Fact]
    public void An_invite_adds_students_until_it_expires_or_is_revoked()
    {
        var org = NewOrganization();
        var invite = org.CreateInvite("hash", "Sensei", Today, 7).Value;

        Assert.Equal(OrganizationRole.Member, org.AcceptInvite("hash", "a1", "Aluno 1", Today).Value.Role);
        Assert.Equal(OrganizationErrors.AlreadyMember, org.AcceptInvite("hash", "a1", "Aluno 1", Today).Error);
        Assert.Equal(OrganizationErrors.InvalidInvite, org.AcceptInvite("outro", "a2", "Aluno 2", Today).Error);
        Assert.Equal(OrganizationErrors.InvalidInvite, org.AcceptInvite("hash", "a2", "Aluno 2", Today.AddDays(8)).Error);
        Assert.True(org.AcceptInvite("hash", "a2", "Aluno 2", Today.AddDays(7)).IsSuccess);
        Assert.Equal(2, invite.Uses);

        org.RevokeInvite(invite.Id);
        Assert.Equal(OrganizationErrors.InvalidInvite, org.AcceptInvite("hash", "a3", "Aluno 3", Today).Error);
        Assert.Equal(OrganizationErrors.InvalidInvite, org.CreateInvite("hash2", "Sensei", Today, 0).Error);
    }

    [Fact]
    public void Attendance_has_one_training_per_day_and_counts_since_a_date()
    {
        var org = NewOrganization();
        var a = org.AddMember("a", "Aluno A", OrganizationRole.Member, Today).Value;
        var b = org.AddMember("b", "Aluno B", OrganizationRole.Member, Today).Value;

        org.RecordTraining(Today.AddDays(-7), [a.Id, b.Id], null, "Sensei", Today);
        org.RecordTraining(Today, [a.Id], "Kata", "Sensei", Today);
        org.RecordTraining(Today, [a.Id, b.Id, a.Id], "Kata e kumite", "Sensei", Today);

        Assert.Equal(2, org.Trainings.Count);
        Assert.Equal([a.Id, b.Id], org.Trainings[0].Attendees);
        Assert.Equal((2, 2), org.AttendanceSince(b.Id, Today.AddDays(-30)));
        Assert.Equal((1, 1), org.AttendanceSince(b.Id, Today));
        Assert.Equal(OrganizationErrors.FutureTraining, org.RecordTraining(Today.AddDays(1), [], null, "Sensei", Today).Error);
        Assert.Equal(OrganizationErrors.MemberNotFound, org.RecordTraining(Today, [Guid.NewGuid()], null, "Sensei", Today).Error);

        org.RemoveMember(b.Id);
        Assert.All(org.Trainings, t => Assert.DoesNotContain(b.Id, t.Attendees));
        Assert.True(org.RemoveTraining(org.Trainings[0].Id).IsSuccess);
        Assert.Single(org.Trainings);
    }

    [Fact]
    public void Ranks_keep_their_order_and_can_be_moved()
    {
        var org = NewOrganization();
        var a = org.SaveRank(null, Rank("Branca", "8º kyu")).Value;
        var b = org.SaveRank(null, Rank("Azul", "7º kyu")).Value;

        org.MoveRank(b.Id, -1);

        Assert.Equal([b.Id, a.Id], org.Ranks.Select(r => r.Id));
        Assert.True(org.MoveRank(b.Id, -1).IsSuccess);
        Assert.Equal(b.Id, org.Ranks[0].Id);
    }

    [Fact]
    public void A_rank_in_use_cannot_be_removed_nor_the_program_replaced()
    {
        var org = NewOrganization();
        var blue = org.SaveRank(null, Rank("Faixa azul", "7º kyu")).Value;
        var aluno = org.AddMember("aluno", "Aluno", OrganizationRole.Member, Today).Value;
        org.SetCurrentRank(aluno.Id, blue.Id);

        Assert.Equal(OrganizationErrors.RankInUse, org.RemoveRank(blue.Id).Error);
        Assert.Equal(OrganizationErrors.ProgramInUse, org.ReplaceProgram([Rank("Outra", "1º kyu")]).Error);
    }

    [Fact]
    public void Invalid_belt_color_falls_back_to_neutral()
    {
        var org = NewOrganization();
        var rank = org.SaveRank(null, Rank("Faixa", "1º kyu") with { BeltColor = "red" }).Value;

        Assert.Equal("#d6d3d1", rank.BeltColor);
    }
}
