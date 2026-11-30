export const templates = [
  {
    title: '埃氏筛',
    description: '素数 p 从 p² 开始标记。适合预处理 0 到 n 的素数，n ≥ 0。',
    code: `#include <vector>

std::vector<bool> eratosthenes(int n) {
    std::vector<bool> prime(n + 1, true);
    prime[0] = false;
    if (n >= 1) prime[1] = false;
    for (int p = 2; p <= n / p; ++p) {
        if (!prime[p]) continue;
        for (long long j = 1LL * p * p; j <= n; j += p)
            prime[j] = false;
    }
    return prime;
}`,
  },
  {
    title: '欧拉线性筛',
    description: '每个合数只由最小质因子标记一次。',
    code: `#include <vector>

std::vector<int> linearSieve(int n) {
    std::vector<bool> composite(n + 1, false);
    std::vector<int> primes;
    for (int i = 2; i <= n; ++i) {
        if (!composite[i]) primes.push_back(i);
        for (int p : primes) {
            if (p > n / i) break;
            composite[i * p] = true;
            if (i % p == 0) break;
        }
    }
    return primes;
}`,
  },
  {
    title: 'GCD、LCM 与质因数分解',
    description: 'GCD 与 LCM 接受非负整数。LCM 先除后乘，结果需在 long long 的范围内。分解要求 n ≥ 1。',
    code: `#include <utility>
#include <vector>

long long gcdNonnegative(long long a, long long b) {
    while (b != 0) {
        long long r = a % b;
        a = b;
        b = r;
    }
    return a;
}

long long lcmNonnegative(long long a, long long b) {
    if (a == 0 || b == 0) return 0;
    return a / gcdNonnegative(a, b) * b;
}

std::vector<std::pair<int, int>> factorize(int n) {
    std::vector<std::pair<int, int>> factors;
    for (int p = 2; p <= n / p; ++p) {
        int exponent = 0;
        while (n % p == 0) {
            n /= p;
            ++exponent;
        }
        if (exponent > 0) factors.emplace_back(p, exponent);
    }
    if (n > 1) factors.emplace_back(n, 1);
    return factors;
}`,
  },
  {
    title: '高精度加法与乘法',
    description: '两个输入为非空的非负整数字符串。低位下标小，乘法同一列的乘积累加完后统一进位。',
    code: `#include <algorithm>
#include <string>
#include <vector>

using Digits = std::vector<long long>;

Digits readDigits(const std::string& s) {
    Digits digits;
    for (auto it = s.rbegin(); it != s.rend(); ++it)
        digits.push_back(*it - '0');
    return digits;
}

std::string digitString(Digits digits) {
    while (digits.size() > 1 && digits.back() == 0)
        digits.pop_back();
    std::string result;
    for (auto it = digits.rbegin(); it != digits.rend(); ++it)
        result += char('0' + *it);
    return result;
}

std::string add(const std::string& x, const std::string& y) {
    Digits a = readDigits(x), b = readDigits(y);
    Digits c(std::max(a.size(), b.size()) + 1, 0);
    int carry = 0;
    for (std::size_t i = 0; i < c.size(); ++i) {
        int sum = carry;
        if (i < a.size()) sum += a[i];
        if (i < b.size()) sum += b[i];
        c[i] = sum % 10;
        carry = sum / 10;
    }
    return digitString(c);
}

std::string multiply(const std::string& x, const std::string& y) {
    Digits a = readDigits(x), b = readDigits(y);
    Digits c(a.size() + b.size(), 0);
    for (std::size_t i = 0; i < a.size(); ++i)
        for (std::size_t j = 0; j < b.size(); ++j)
            c[i + j] += a[i] * b[j];

    for (std::size_t k = 0; k + 1 < c.size(); ++k) {
        c[k + 1] += c[k] / 10;
        c[k] %= 10;
    }
    return digitString(c);
}`,
  },
  {
    title: '单链表节点插入与删除',
    description: '为首节点准备头哨兵。插入先接好新节点的后继，删除先绕开旧节点再释放。',
    code: `struct Node {
    int value;
    Node* next;
};

void insertAfter(Node* p, int value) {
    if (p == nullptr) return;
    Node* x = new Node{value, nullptr};
    x->next = p->next;
    p->next = x;
}

bool eraseAfter(Node* p) {
    if (p == nullptr || p->next == nullptr) return false;
    Node* victim = p->next;
    p->next = victim->next;
    delete victim;
    return true;
}

void listExample() {
    Node head{0, nullptr};
    insertAfter(&head, 42);
    while (eraseAfter(&head)) {}
}`,
  },
  {
    title: '二分答案：最小可行值',
    description: '包裹重量为正数、天数至少为 1。check(mid) 随容量增大从 false 变成 true，右端初始可行。',
    code: `#include <algorithm>
#include <vector>

long long minCapacity(const std::vector<int>& weights, int days) {
    long long L = 0, R = 0;
    for (int w : weights) {
        L = std::max(L, 1LL * w);
        R += w;
    }

    auto check = [&](long long capacity) {
        int used = 1;
        long long load = 0;
        for (int w : weights) {
            if (load > capacity - w) {
                load = 0;
                if (++used > days) return false;
            }
            load += w;
        }
        return true;
    };

    while (L < R) {
        long long mid = L + (R - L) / 2;
        if (check(mid)) R = mid;
        else L = mid + 1;
    }
    return L;
}`,
  },
  {
    title: '归并排序',
    description: '在半开区间 [left, right) 内递归排序。合并时相等先取左侧，保留相等元素的原始顺序。',
    code: `#include <algorithm>
#include <vector>

void mergeRange(std::vector<int>& a, std::vector<int>& buffer,
                int left, int right) {
    if (right - left <= 1) return;
    int mid = left + (right - left) / 2;
    mergeRange(a, buffer, left, mid);
    mergeRange(a, buffer, mid, right);

    int i = left, j = mid;
    for (int k = left; k < right; ++k) {
        if (j == right || (i < mid && a[i] <= a[j]))
            buffer[k] = a[i++];
        else
            buffer[k] = a[j++];
    }
    std::copy(buffer.begin() + left, buffer.begin() + right,
              a.begin() + left);
}

void mergeSort(std::vector<int>& a) {
    std::vector<int> buffer(a.size());
    mergeRange(a, buffer, 0, int(a.size()));
}`,
  },
  {
    title: '区间调度贪心',
    description: '每个活动是正长度的半开区间 [start, end)，目标是选择最多的互不重叠活动。',
    code: `#include <algorithm>
#include <limits>
#include <utility>
#include <vector>

int maxEvents(std::vector<std::pair<int, int>> intervals) {
    std::sort(intervals.begin(), intervals.end(),
              [](const auto& a, const auto& b) {
        return a.second < b.second;
    });
    int lastEnd = std::numeric_limits<int>::lowest();
    int count = 0;
    for (const auto& interval : intervals) {
        int start = interval.first, end = interval.second;
        if (start < lastEnd) continue;
        ++count;
        lastEnd = end;
    }
    return count;
}`,
  },
];
