from scrapling.parser import Selector

from nailsprofi_scraper.extract import (
    extract_contacts,
    extract_price_sections,
    extract_promotions,
    parse_price,
)


def test_parse_price_range() -> None:
    assert parse_price("от 2 500 до 3 700 р.") == (2500, 3700)
    assert parse_price("1900 р.") == (1900, 1900)
    assert parse_price("по запросу") == (None, None)


def test_extract_price_sections() -> None:
    page = Selector(
        """
        <div id="content">
          <table>
            <tr><td colspan="3"><h3>Маникюр</h3></td></tr>
            <tr><td>Аппаратный маникюр</td><td>01:00</td><td>1800 р.</td></tr>
            <tr><td>Дизайн</td><td>от 100 до 300 р.</td></tr>
          </table>
        </div>
        """
    )

    assert extract_price_sections(page) == [
        {
            "name": "Маникюр",
            "items": [
                {
                    "name": "Аппаратный маникюр",
                    "duration": "01:00",
                    "price_text": "1800 р.",
                    "price_rub_min": 1800,
                    "price_rub_max": 1800,
                },
                {
                    "name": "Дизайн",
                    "duration": None,
                    "price_text": "от 100 до 300 р.",
                    "price_rub_min": 100,
                    "price_rub_max": 300,
                },
            ],
        }
    ]


def test_extract_contacts_from_main_content() -> None:
    page = Selector(
        """
        <div id="content">
          <p class="cht1">Москва, улица Тимура Фрунзе 18<br>метро Парк Культуры</p>
          <h3>С 10-00 до 21-00 без выходных.</h3>
          <a href="tel:+74956170019">+7 (495) 617 00 19</a>
          <a href="mailto:info@nailsprofi.ru">info@nailsprofi.ru</a>
        </div>
        <div class="soc-ico"><a href="https://t.me/nailsprofisalon">Telegram</a></div>
        """
    )

    contacts = extract_contacts(page)
    assert contacts["address"] == "Москва, улица Тимура Фрунзе 18 метро Парк Культуры"
    assert contacts["hours"] == "С 10-00 до 21-00 без выходных."
    assert contacts["phones"] == ["+7 (495) 617 00 19"]
    assert contacts["emails"] == ["info@nailsprofi.ru"]


def test_extract_promotions_from_list() -> None:
    page = Selector(
        """
        <h1>Скидки и бонусы</h1>
        <div id="content">
          <h4>Студия красоты</h4>
          <div class="standard-number-list">
            <ul><li>В день рождения скидка <span>-20%</span></li></ul>
          </div>
        </div>
        """
    )

    promotions = extract_promotions(page)
    assert promotions["headings"] == ["Скидки и бонусы", "Студия красоты"]
    assert promotions["offers"] == ["В день рождения скидка -20%"]
