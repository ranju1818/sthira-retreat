-- Name the lead teacher and remove a collaborator who is no longer listed.
update public.practitioners
set name = 'Ranjith',
    role = 'Founder. Yoga, meditation and pranayama teacher',
    summary = 'Ranjith is from India and is a certified yoga, meditation and pranayama teacher. Ranjith leads the practice at the centre of every STHIRA class, private session and retreat.',
    approval = 'approved',
    is_visible = true
where slug = 'founder';

delete from public.practitioners where slug = 'olgica';
