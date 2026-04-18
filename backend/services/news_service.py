from models.news import (
    create_news, get_all_verified_news, get_trending_news,
    search_news, get_flagged_news, like_news, get_news_by_id
)
from verifier import verify_news


def submit_news(title, description, image_path, extra_file, location,
                reporter_id, anonymous):
    # Run AI verification
    verification = verify_news(title, description, image_path)
    status = verification['status']

    news_id = create_news(
        title, description, image_path, extra_file,
        location, status, reporter_id, anonymous
    )
    return {
        'message': 'News submitted successfully',
        'news_id': news_id,
        'status': status,
        'verification_report': verification
    }, 201


def fetch_verified_news():
    return get_all_verified_news()


def fetch_trending():
    return get_trending_news()


def fetch_search(keyword, location):
    return search_news(keyword, location)


def fetch_flagged():
    return get_flagged_news()


def toggle_like(news_id, user_id):
    return like_news(news_id, user_id)


def fetch_news_detail(news_id):
    return get_news_by_id(news_id)
