#include "fan_calculator.h"
#include "stringify.h"
#include <iostream>
#include <string>
int main(){std::string d;int flag,round,seat,flowers;while(std::cin>>d>>flag>>round>>seat>>flowers){mahjong::calculate_param_t p{};mahjong::fan_table_t f{};auto e=mahjong::string_to_tiles(d.c_str(),&p.hand_tiles,&p.win_tile);p.win_flag=flag;p.prevalent_wind=(mahjong::wind_t)round;p.seat_wind=(mahjong::wind_t)seat;p.flower_count=flowers;int v=e?int(e):mahjong::calculate_fan(&p,&f);std::cout<<v;for(int i=0;i<mahjong::FAN_TABLE_SIZE;i++)if(f[i])std::cout<<"|"<<mahjong::fan_name[i]<<":"<<f[i]*mahjong::fan_value_table[i];std::cout<<"\n";}}
