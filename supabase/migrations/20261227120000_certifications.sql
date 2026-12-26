-- Deuxième certification : Google Cloud PCA (« pca »), à côté d'AWS SAP-C03 (« sap »).
-- Rien n'est supprimé : les lignes existantes restent celles d'AWS.

-- PCA a six domaines.
alter table public.answers drop constraint answers_domain_check;
alter table public.answers add constraint answers_domain_check check (domain between 1 and 6);

-- Une date d'examen par certification, et la dernière choisie.
alter table public.profiles add column pca_exam_date date;
alter table public.profiles add column cert text not null default 'sap' check (cert in ('sap', 'pca'));

-- Un examen en cours au plus, par certification.
alter table public.exams add column cert text not null default 'sap' check (cert in ('sap', 'pca'));
drop index public.exams_one_open;
create unique index exams_one_open on public.exams (user_id, cert) where submitted_at is null;
