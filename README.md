# Khalef Yaddaden — academic website

Source of **[khalefyaddaden.github.io](https://khalefyaddaden.github.io)**.

I am an associate researcher in mathematics at the [Institut de Recherche Mathématique Avancée](https://irma.math.unistra.fr/) (IRMA), University of Strasbourg. My research interests lie in multiple zeta values and their analogues, such as cyclotomic analogues and $q$-analogues, as well as their connections to associators and Grothendieck–Teichmüller theory.

## What you will find on the site

| Page | Content |
| --- | --- |
| [Home](https://khalefyaddaden.github.io/) | Short biography, news and selected papers |
| [Publications](https://khalefyaddaden.github.io/publications/) | Articles, preprints, proceedings and theses |
| [Activities](https://khalefyaddaden.github.io/activities/) | Seminars, conferences, workshops and talks |
| [Teaching](https://khalefyaddaden.github.io/teaching/) | Courses taught in Strasbourg and Caen |
| [CV](https://khalefyaddaden.github.io/cv/) | Positions, education and languages |
| [Braids](https://khalefyaddaden.github.io/braids/) | Interactive 3D calculator for braids with four strands |

## The braid calculator

The [Braids](https://khalefyaddaden.github.io/braids/) page lets you compose elements of the braid group $B_4$, using the half twists $\sigma_i$, the pure braid generators $x_{ij}$ and commutators. It draws the concatenation of the factors next to the same braid pulled tight by an isotopy fixing its endpoints. It was created using [Claude](https://claude.ai).

## Running the site locally

The site is built with [Jekyll](https://jekyllrb.com/). With Ruby 3.3 and Bundler installed:

```bash
git clone https://github.com/khalefyaddaden/khalefyaddaden.github.io.git
cd khalefyaddaden.github.io
bundle install
bundle exec jekyll serve
```

The site is then available at <http://localhost:4000>.

Every push to `main` builds and deploys the site to GitHub Pages through [GitHub Actions](.github/workflows/jekyll.yml).

## Where to edit

| To change | Edit |
| --- | --- |
| Biography | `_pages/about.md` |
| Publications, preprints, proceedings | `_bibliography/*.bib`, with PDFs in `assets/pdf/` and thumbnails in `assets/img/publication_preview/` |
| Links to co-authors' pages | `_data/coauthors.yml` |
| Talks and conferences | `_pages/activities.md` |
| Courses | `_pages/teaching.md` |
| CV | `_data/cv.yml` |
| News | `_news/` |
| Braid calculator | `_pages/braids.md`, `_includes/braids.liquid`, `assets/js/braids.js` |
| Site settings and profile identifiers | `_config.yml` |

## Credits and license

This website is based on the [al-folio](https://github.com/alshedivat/al-folio) theme by Maruan Al-Shedivat and contributors, released under the [MIT License](LICENSE). The license applies to the theme's code; it is not a statement about the reuse of the papers, theses and images hosted here.
